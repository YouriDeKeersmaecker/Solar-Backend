import { prisma } from '../data'; 
import type { Star, StarCreateInput, StarUpdateInput } from '../types/star';
import * as systemService from './system';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError'; 

const STAR_SELECT = {
  id: true,
  name: true,
  class: true,     
  system: {
    select: {
      id: true,
      name: true,
    },
  },
};

export const getAll = async (): Promise<Star[]> => {
  return prisma.star.findMany({
    select: STAR_SELECT,
  });
};

export const getById = async (id: number): Promise<Star> => {
  const star = await prisma.star.findUnique({
    where: {
      id,
    },
    select: STAR_SELECT,
  });

  if (!star) {
    throw ServiceError.notFound('No star with this id exists');
  }
  return star;
};

export const create = async ({ 
  name, 
  class: starClass, 
  systemId,
}: StarCreateInput): Promise<Star> => {

  try {
    await systemService.checkSystemExists(systemId);
    
    return await prisma.star.create({
      data: {
        name,
        class: starClass,
        system_id: systemId,
      },
      select: STAR_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (id: number,{name, class: starClass, systemId}: StarUpdateInput): Promise<Star> => {
  try {
    await systemService.checkSystemExists(systemId);
    return await prisma.star.update({
      where: {
        id,
      },
      data: {
        name, 
        class: starClass,
        system_id: systemId,
      },
      select: STAR_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (id: number): Promise<void> => {
  try {
    await prisma.star.delete({
      where: {
        id,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};
