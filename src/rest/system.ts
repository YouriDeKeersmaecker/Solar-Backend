import Router from '@koa/router';
import * as systemService from '../service/system';
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  CreateSystemRequest,
  CreateSystemResponse,
  GetAllSystemsResponse,
  GetSystemByIdResponse,
  UpdateSystemRequest,
  UpdateSystemResponse,
} from '../types/system';
import type { IdParams } from '../types/common';

const getAllSystems = async (ctx: KoaContext<GetAllSystemsResponse>) => {
  const systems = await systemService.getAll();
  ctx.status = 201;
  ctx.body = {
    items: systems,
  };
};

const getSystemById = async (ctx: KoaContext<GetSystemByIdResponse, IdParams>) => {
  const system = await systemService.getById(Number(ctx.params.systemId));
  ctx.body = system;
};

const createSystem = async (ctx: KoaContext<CreateSystemResponse, void, CreateSystemRequest>) => {
  const system = await systemService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = system;
};

const updateSystem = async (ctx: KoaContext<UpdateSystemResponse, IdParams, UpdateSystemRequest>) => {
  const system = await systemService.updateById(Number(ctx.params.systemId), ctx.request.body);
  ctx.body = system;
};

const deleteSystem = async (ctx: KoaContext<void, IdParams>) => {
  await systemService.deleteById(Number(ctx.params.systemId));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/systems',
  });

  router.get('/', getAllSystems);
  router.get('/:systemId', getSystemById);
  router.post('/', createSystem);
  router.put('/:systemId', updateSystem);
  router.delete('/:systemId', deleteSystem);

  parent.use(router.routes()).use(router.allowedMethods());
};
