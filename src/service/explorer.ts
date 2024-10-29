import { prisma } from '../data'; 
import type { Explorer, ExplorerCreateInput, ExplorerUpdateInput } from '../types/explorer';
import * as systemService from './system';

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
    throw new Error('No explorer with this explorerId exists');
  }

  return explorer;
};

export const create = async ({ name, height, weight, systemId }: ExplorerCreateInput): Promise<Explorer> => {
  const existingSystem = await systemService.getById(systemId);

  if (!existingSystem) {
    throw new Error(`There is no system with id ${systemId}.`);
  }

  // Create a new explorer in the database
  return prisma.explorer.create({
    data: {
      name,
      height,
      weight,
      systemId,
    },
    select: EXPLORER_SELECT,
  });
};

export const updateById = async (explorerId: number, {
  name,
  height,
  weight,
  systemId,
}: ExplorerUpdateInput): Promise<Explorer> => {
  const existingSystem = await systemService.getById(systemId);

  if (!existingSystem) {
    throw new Error(`There is no system with id ${systemId}.`);
  }

  return prisma.explorer.update({
    where: {
      explorerId, 
    },
    data: {
      name,
      height,
      weight,
      systemId: systemId, 
    },
    select: EXPLORER_SELECT,
  });
};

export const deleteById = async (explorerId: number): Promise<void> => {
  await prisma.explorer.delete({
    where: {
      explorerId,
    },
  });
};

