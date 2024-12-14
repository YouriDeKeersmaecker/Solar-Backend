import ServiceError from '../core/serviceError';
import { prisma } from '../data';
import type { Planet, PlanetCreateInput, PlanetUpdateInput } from '../types/planet';
import handleDBError from './_handleDBError';
import * as systemService from './system';
import * as resourceService from './resource';

const PLANET_SELECT = {
  id: true,
  name: true,
  livable: true,
  oxygenLevels: true,
  resources: {
    select: {
      id: true,
      name: true,
    },
  },
};

export const getAll = async (): Promise<Planet[]> => {
  return prisma.planet.findMany();
};

export const getById = async (id: number): Promise<Planet> => {
  const planet = await prisma.planet.findUnique({
    where: {
      id,
    },
    select: PLANET_SELECT,
  });
  if (!planet) {
    throw ServiceError.notFound('No planet with this id exists');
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
    console.log(systemId);
    await resourceService.checkResourcesExist(resourceIds);

    return await prisma.planet.create({
      data: {
        name,
        livable,
        oxygenLevels,
        system_id: systemId,
        resources: {
          connect: resourceIds.map((resourceId) => ({ id: resourceId })),
        },
      },
      select: PLANET_SELECT,
    });
  } catch (error) {
    handleDBError(error);
    throw error;
  } 
};

export const updateById = async (id: number, 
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
        id,
      },
      data: {
        name,
        livable,
        oxygenLevels,
        system_id: systemId,
        resources: {
          connect: resourceIds.map((resourceId) => ({ id: resourceId })),
        },   
      },
      select: PLANET_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (id: number): Promise<void> => {
  try {
    await prisma.planet.delete({
      where: {
        id,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const checkPlanetsExist = async (ids: number[]) => {
  const count = await prisma.planet.count({
    where: {
      id: {
        in: ids,
      },
    },
  });

  if (count !== ids.length) {
    throw ServiceError.notFound('One or more planets with the provided IDs do not exist');
  }
};
