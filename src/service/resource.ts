import { prisma } from '../data';
import type { Resource, ResourceCreateInput, ResourceUpdateInput } from '../types/resource';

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
  return prisma.resource.findMany({
    select: RESOURCE_SELECT,
  });
};

export const getById = async (resourceId: number): Promise<Resource> => {
  const resource = await prisma.resource.findUnique({
    where: {
      resourceId,
    },
    select: RESOURCE_SELECT,
  });

  if (!resource) {
    throw new Error('No resource with this resourceId exists');
  }

  return resource;
};

export const create = async ({ name, hazardous, type, planetIds }: ResourceCreateInput): Promise<Resource> => {
  
  return prisma.resource.create({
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
};

export const updateById = async (resourceId: number,
  { name, hazardous, type, planetIds }: ResourceUpdateInput): Promise<Resource> => {

  return prisma.resource.update({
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
};

export const deleteById = async (resourceId: number): Promise<void> => {
  await prisma.resource.delete({
    where: {
      resourceId,
    },
  });
};
