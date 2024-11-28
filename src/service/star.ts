import { prisma } from '../data'; 
import type { Star, StarCreateInput, StarUpdateInput } from '../types/star';
import * as systemService from './system';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError'; 

const STAR_SELECT = {
  starId: true,
  name: true,
  class: true,     
  system: {
    select: {
      systemId: true,
      name: true,
    },
  },
};

export const getAll = async (): Promise<Star[]> => {
  return prisma.star.findMany({
    select: STAR_SELECT,
  });
};

export const getById = async (starId: number): Promise<Star> => {
  const star = await prisma.star.findUnique({
    where: {
      starId,
    },
    select: STAR_SELECT,
  });

  if (!star) {
    throw ServiceError.notFound('No star with this starId exists');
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
        systemId,
      },
      select: STAR_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (starId: number,{name, class: starClass, systemId}: StarUpdateInput): Promise<Star> => {
  try {
    await systemService.checkSystemExists(systemId);
    return await prisma.star.update({
      where: {
        starId,
      },
      data: {
        name, 
        class: starClass,
        systemId,
      },
      select: STAR_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const deleteById = async (starId: number): Promise<void> => {
  try {
    await prisma.star.delete({
      where: {
        starId,
      },
    });
  } catch (error) {
    throw handleDBError(error);
  }
};
