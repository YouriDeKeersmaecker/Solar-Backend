import { prisma } from '../data'; // Adjust the import path as needed
import type { System, SystemCreateInput, SystemUpdateInput } from '../types/system';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError';

export const getAll = async (): Promise<System[]> => {
  return prisma.system.findMany();
};

export const getById = async (id: number): Promise<System> => {
  const system = await prisma.system.findUnique({
    where: {
      id,
    },
    include: {
      stars: {
        select: {
          starId: true,
          name: true,
          class: true,
        },
      },
      planets: {
        select: {
          planetId: true,
          name: true,
          livable: true,
          oxygenLevels: true,
        },
      },
    },
  });

  if (!system) {
    throw ServiceError.notFound(`System with ID ${id} not found`);
  }

  return system;
};

export const create = async ({name}: SystemCreateInput): Promise<System> => {
  try {
    return await prisma.system.create({
      data: { name },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (id: number, changes: SystemUpdateInput): Promise<System> => {
  try {
    return await prisma.system.update({
      where: {
        id,
      },
      data: changes,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (id: number): Promise<void> => {
  try {
    await prisma.system.delete({
      where: {
        id,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const checkSystemExists = async (id: number) => {
  const count = await prisma.system.count({
    where: {
      id,
    },
  });

  if (count === 0) {
    throw ServiceError.notFound('No system with this id exists');
  }
};
