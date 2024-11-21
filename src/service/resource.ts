import { prisma } from '../data';
import type { Resource, ResourceCreateInput, ResourceUpdateInput } from '../types/resource';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError';
import * as planetService from './planet';

const RESOURCE_SELECT = {
  resourceId: true,
  name: true,
  hazardous: true,
  type: true,
  planets: {
    select: {
      planetId: true,
      name: true,
    },
  },
};

export const getAll = async (): Promise<Resource[]> => {
  return prisma.resource.findMany();
};

export const getById = async (resourceId: number): Promise<Resource> => {
  const resource = await prisma.resource.findUnique({
    where: {
      resourceId,
    },
    select: RESOURCE_SELECT,
  });

  if (!resource) {
    throw ServiceError.notFound('No resource with this resourceId exists');
  }

  return resource;
};

export const create = async ({ name, hazardous, type, planetIds }: ResourceCreateInput): Promise<Resource> => {
  try {
    await planetService.checkPlanetsExist(planetIds);

    return await prisma.resource.create({
      data: {
        name,
        hazardous,
        type,
        planets: {
          connect: planetIds.map((planetId) => ({planetId })),
        },
      },
      select: RESOURCE_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (resourceId: number,
  { name, hazardous, type, planetIds }: ResourceUpdateInput): Promise<Resource> => {

  try { 
    await planetService.checkPlanetsExist(planetIds);
    return await prisma.resource.update({
      where: {
        resourceId,
      },
      data: {
        name,
        hazardous,
        type,
        planets: {
          connect: planetIds.map((planetId) => ({planetId })),
        },
      },
      select: RESOURCE_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (resourceId: number): Promise<void> => {
  try {
    await prisma.resource.delete({
      where: {
        resourceId,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const checkResourcesExist = async (resourceIds: number[]) => {
  const count = await prisma.resource.count({
    where: {
      resourceId: {
        in: resourceIds,
      },
    },
  });

  if (count !== resourceIds.length) {
    throw ServiceError.notFound('One or more planets with the provided IDs do not exist');
  }
};
