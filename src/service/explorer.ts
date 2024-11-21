import { prisma } from '../data'; 
import type { Explorer, ExplorerCreateInput, ExplorerUpdateInput } from '../types/explorer';
import * as systemService from './system';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError';

const EXPLORER_SELECT = {
  explorerId: true,
  name: true,
  height: true,
  weight: true,
  system: {
    select: {
      systemId: true,
      name: true,
    },
  },
};

export const getAll = async (): Promise<Explorer[]> => {
  return prisma.explorer.findMany({
    select: EXPLORER_SELECT,
  });
};

export const getById = async (explorerId: number): Promise<Explorer> => {
  const explorer = await prisma.explorer.findUnique({
    where: {
      explorerId, 
    },
    select: EXPLORER_SELECT,
  });

  if (!explorer) {
    throw ServiceError.notFound('No explorer with this explorerId exists');
  }

  return explorer;
};

export const create = async ({ name, height, weight, systemId }: ExplorerCreateInput): Promise<Explorer> => {
  try {
    await systemService.checkSystemExists(systemId);
    return await prisma.explorer.create({
      data: {
        name,
        height,
        weight,
        systemId,
      },
      select: EXPLORER_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (explorerId: number, {name, height, weight, systemId,
}: ExplorerUpdateInput): Promise<Explorer> => {
  try {
    await systemService.checkSystemExists(systemId);
    return await prisma.explorer.update({
      where: {
        explorerId, 
      },
      data: {
        name,
        height,
        weight,
        systemId, 
      },
      select: EXPLORER_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (explorerId: number): Promise<void> => {
  try {
    await prisma.explorer.delete({
      where: {
        explorerId,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

