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

const getAllResources = async (ctx: KoaContext<GetAllResourcesResponse>) => {
  ctx.body = {
    items: await resourceService.getAll(),
  };
};

const createResource = async (ctx: KoaContext<CreateResourceResponse, void, CreateResourceRequest>) => {
  const newResource = await resourceService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = newResource;
};

const getResourceById = async (ctx: KoaContext<GetResourceByIdResponse, IdParams>) => {
  ctx.body = await resourceService.getById(Number(ctx.params.resourceId));
};

const updateResource = async (ctx: KoaContext<UpdateResourceResponse, IdParams, UpdateResourceRequest>) => {
  ctx.body = await resourceService.updateById(Number(ctx.params.resourceId), ctx.request.body);
};

const deleteResource = async (ctx: KoaContext<void, IdParams>) => {
  await resourceService.deleteById(Number(ctx.params.resourceId));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/resources',
  });

  router.get('/', getAllResources);
  router.post('/', createResource);
  router.get('/:resourceId', getResourceById);
  router.put('/:resourceId', updateResource);
  router.delete('/:resourceId', deleteResource);

  parent.use(router.routes()).use(router.allowedMethods());
};
