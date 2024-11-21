import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { Planet, PlanetCreateInput, PlanetUpdateInput } from '../types/planet';
import handleDBError from './_handleDBError';
import * as systemService from './system';
import * as resourceService from './resource';

const PLANET_SELECT = {
  planetId: true,
  name: true,
  livable: true,
  oxygenLevels: true,
  resources: {
    select: {
      resourceId: true,
      name: true,
    },
  },
};

export const getAll = async (): Promise<Planet[]> => {
  return prisma.planet.findMany();
};

export const getById = async (planetId: number): Promise<Planet> => {
  const planet = await prisma.planet.findUnique({
    where: {
      planetId,
    },
    select: PLANET_SELECT,
  });
  if (!planet) {
    throw ServiceError.notFound('No planet with this planetId exists');
  }

  return planet;
};

export const create = async ({ name, 
  livable,
  oxygenLevels,
  systemId,
  resourceIds, 
}: PlanetCreateInput): Promise<Planet> => {
  try {
    await systemService.checkSystemExists(systemId);
    await resourceService.checkResourcesExist(resourceIds);

    return await prisma.planet.create({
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
  } catch (error) {
    handleDBError(error);
    throw error;
  } 
};

export const updateById = async (planetId: number, 
  { name, 
    livable,
    oxygenLevels,
    systemId,
    resourceIds,
  }: PlanetUpdateInput): Promise<Planet> => {
  try {
    await systemService.checkSystemExists(systemId);
    await resourceService.checkResourcesExist(resourceIds);

    return await prisma.planet.update({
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
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (planetId: number): Promise<void> => {
  try {
    await prisma.planet.delete({
      where: {
        planetId,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const checkPlanetsExist = async (planetIds: number[]) => {
  const count = await prisma.planet.count({
    where: {
      planetId: {
        in: planetIds,
      },
    },
  });

  if (count !== planetIds.length) {
    throw ServiceError.notFound('One or more planets with the provided IDs do not exist');
  }
};
