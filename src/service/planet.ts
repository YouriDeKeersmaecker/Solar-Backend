import { prisma } from '../data';
import type { Planet, PlanetCreateInput, PlanetUpdateInput } from '../types/planet';

const PLANET_SELECT = {
  planetId: true,
  name: true,
  livable: true,
  oxygenLevels: true,
  system: {
    select: {
      systemId: true,
      name: true,
    },
  },
  resources: {
    select: {
      resourceId: true,
      name: true,
    },
  },
};

export const getAll = async (): Promise<Planet[]> => {
  return prisma.planet.findMany({
    select: PLANET_SELECT,
  });
};

export const getById = async (planetId: number): Promise<Planet> => {
  const planet = await prisma.planet.findUnique({
    where: {
      planetId,
    },
    select: PLANET_SELECT,
  });
  if (!planet) {
    throw new Error('No planet with this planetId exists');
  }

  return planet;
};

export const create = async ({ name, livable, oxygenLevels, systemId, resourceIds, 
}: PlanetCreateInput): Promise<Planet> => {

  return prisma.planet.create({
    data: {
      name,
      livable,
      oxygenLevels,
      systemId,
      resources: {
        connect: resourceIds.map((resourceId) => ({ resourceId })),
      },
    },
    select: PLANET_SELECT,
  });
};

export const updateById = async (planetId: number, 
  { name, livable, oxygenLevels, systemId, resourceIds }: PlanetUpdateInput): Promise<Planet> => {

  return prisma.planet.update({
    where: {
      planetId,
    },
    data: {
      name,
      livable,
      oxygenLevels,
      systemId,
      resources: {
        connect: resourceIds.map((resourceId) => ({ resourceId })),
      },   
    },
    select: PLANET_SELECT,
  });
};

export const deleteById = async (planetId: number): Promise<void> => {
  await prisma.planet.delete({
    where: {
      planetId,
    },
  });
};
