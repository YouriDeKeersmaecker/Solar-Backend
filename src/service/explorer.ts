import { prisma } from '../data'; 
import type { Explorer, ExplorerUpdateInput, PublicExplorer, RegisterExplorerRequest } from '../types/explorer';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError';
import { hashPassword, verifyPassword } from '../core/password'; 
import jwt from 'jsonwebtoken';
import { getLogger } from '../core/logging'; 
import { generateJWT, verifyJWT } from '../core/jwt';
import type { SessionInfo } from '../types/auth'; 
import Role from '../core/roles';

export const checkAndParseSession = async (
  authHeader?: string,
): Promise<SessionInfo> => {
  if (!authHeader) {
    throw ServiceError.unauthorized('You need to be signed in');
  }

  if (!authHeader.startsWith('Bearer ')) {
    throw ServiceError.unauthorized('Invalid authentication token');
  }

  const authToken = authHeader.substring(7);

  try {
    const { roles, sub } = await verifyJWT(authToken); 

    return {
      explorerId: Number(sub),
      roles,
    };
  } catch (error: any) {
    getLogger().error(error.message, { error });

    if (error instanceof jwt.TokenExpiredError) {
      throw ServiceError.unauthorized('The token has expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw ServiceError.unauthorized(
        `Invalid authentication token: ${error.message}`,
      );
    } else {
      throw ServiceError.unauthorized(error.message);
    }
  }
};

const makeExposedExplorer = ({ id, name, height, weight, email, system}: Explorer): PublicExplorer => ({
  id,
  name,
  height,
  weight,
  email,
  system,
});

export const checkRole = (role: string, roles: string[]): void => {
  const hasPermission = roles.includes(role); 

  if (!hasPermission) {
    throw ServiceError.forbidden(
      'You are not allowed to view this part of the application',
    );
  }
};

export const register = async ({
  height,
  weight,
  name,
  email, 
  password, 
  systemId,
}: RegisterExplorerRequest): Promise<string> => {
  try {
    const passwordHash = await hashPassword(password);

    const explorer = await prisma.explorer.create({
      data: {
        name,
        height,
        weight,
        email,
        password_hash: passwordHash,
        roles: [Role.USER],
        system_id: systemId,
      },
      include: {
        system: { 
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!explorer) {
      throw ServiceError.internalServerError(
        'An unexpected error occured when creating the explorer',
      );
    }

    return await generateJWT(explorer);
  } catch (error) {
    throw handleDBError(error); 
  }
};

export const login = async (
  email: string,
  password: string,
): Promise<string> => {
  const explorer = await prisma.explorer.findUnique({
    where: { email },
    include: {
      system: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!explorer) {
    // DO NOT expose we don't know the user
    throw ServiceError.unauthorized(
      'The given email and password do not match',
    );
  }

  const passwordValid = await verifyPassword(password, explorer.password_hash);

  if (!passwordValid) {
    // DO NOT expose we know the user but an invalid password was given
    throw ServiceError.unauthorized(
      'The given email and password do not match',
    );
  }

  return await generateJWT(explorer); 
};

export const getAll = async (): Promise<PublicExplorer[]> => {
  const explorers = await prisma.explorer.findMany({
    include: {
      system: { 
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
  return explorers.map(makeExposedExplorer);
};

export const getById = async (id: number): Promise<PublicExplorer> => {
  const explorer = await prisma.explorer.findUnique({
    where: {
      id,
    },
    include: {
      system: {  
        select: {
          id: true,
          name: true,  
        },
      },
    },
  });

  if (!explorer) {
    throw ServiceError.notFound('No explorer with this id exists');
  }

  return makeExposedExplorer(explorer);
};

export const updateById = async (id: number, changes: ExplorerUpdateInput): Promise<PublicExplorer> => {
  try {
    const explorer = await prisma.explorer.update({
      where: {
        id,
      },
      data: {
        name: changes.name,
        height: changes.height,
        weight: changes.weight,
        email: changes.email,
        system: {
          connect: { id: changes.systemId }, // Correct way to update the relation
        },
      },
      include: {
        system: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
    return makeExposedExplorer(explorer);
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (id: number): Promise<void> => {
  try {
    await prisma.explorer.delete({
      where: {
        id,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

