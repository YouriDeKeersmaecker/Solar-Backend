import { prisma } from '../data'; // Adjust the import path as needed
import type { System, SystemCreateInput, SystemUpdateInput } from '../types/system';

export const getAll = async (): Promise<System[]> => {
  return prisma.system.findMany();
};

export const getById = async (systemId: number): Promise<System> => {
  const system = await prisma.system.findUnique({
    where: {
      systemId: systemId,
    },
    include: { //alleen de sterren deel van het system
      stars: {
        select: {
          starId: true,
          name: true,
          class: true,
        },
      },
    },
  });

  if (!system) {
    throw new Error(`System with ID ${systemId} not found`);
  }

  return system;
};

export const create = async ({name}: SystemCreateInput): Promise<System> => {
  return prisma.system.create({
    data: {name },
  });
};

export const updateById = async (systemId: number, changes: SystemUpdateInput): Promise<System> => {
  return prisma.system.update({
    where: {
      systemId,
    },
    data: changes,
  });
};

export const deleteById = async (systemId: number): Promise<void> => {
  await prisma.system.delete({
    where: {
      systemId,
    },
  });
};

