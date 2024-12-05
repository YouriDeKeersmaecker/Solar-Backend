import Router from '@koa/router';
import * as resourceService from '../service/resource'; // Adjust the path according to your file structure
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  CreateResourceRequest,
  CreateResourceResponse,
  GetAllResourcesResponse,
  GetResourceByIdResponse,
  UpdateResourceRequest,
  UpdateResourceResponse,
} from '../types/resource';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication } from '../core/auth';

const getAllResources = async (ctx: KoaContext<GetAllResourcesResponse>) => {
  ctx.body = {
    items: await resourceService.getAll(),
  };
};
getAllResources.validationScheme = null;

const createResource = async (ctx: KoaContext<CreateResourceResponse, void, CreateResourceRequest>) => {
  const newResource = await resourceService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = newResource;
};
createResource.validationScheme = {
  body: {
    name: Joi.string(),
    hazardous: Joi.boolean(),
    type: Joi.string(),
    planetIds: Joi.array().items(Joi.number()),
  },
};

const getResourceById = async (ctx: KoaContext<GetResourceByIdResponse, IdParams>) => {
  ctx.body = await resourceService.getById(Number(ctx.params.resourceId));
};
getResourceById.validationScheme = {
  params: {
    resourceId: Joi.number(),
  },
};

const updateResource = async (ctx: KoaContext<UpdateResourceResponse, IdParams, UpdateResourceRequest>) => {
  ctx.body = await resourceService.updateById(Number(ctx.params.resourceId), ctx.request.body);
};
updateResource.validationScheme = {
  params: {
    resourceId: Joi.number(),
  },
  body: {
    name: Joi.string(),
    hazardous: Joi.boolean(),
    type: Joi.string(),
    planetIds: Joi.array().items(Joi.number()),
  },
};

const deleteResource = async (ctx: KoaContext<void, IdParams>) => {
  await resourceService.deleteById(Number(ctx.params.resourceId));
  ctx.status = 204;
};
deleteResource.validationScheme = { 
  params: {
    resourceId: Joi.number(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/resources',
  });

  router.use(requireAuthentication);

  router.get('/', validate(getAllResources.validationScheme), getAllResources);
  router.post('/', validate(createResource.validationScheme), createResource);
  router.get('/:id', validate(getResourceById.validationScheme), getResourceById);
  router.put('/:id', validate(updateResource.validationScheme), updateResource);
  router.delete('/:id', validate(deleteResource.validationScheme), deleteResource);

  parent.use(router.routes()).use(router.allowedMethods());
};
