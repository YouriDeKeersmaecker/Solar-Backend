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
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication } from '../core/auth';

const getAllSystems = async (ctx: KoaContext<GetAllSystemsResponse>) => {
  const systems = await systemService.getAll();
  ctx.body = {
    items: systems,
  };
};
getAllSystems.validationScheme = null;

const getSystemById = async (ctx: KoaContext<GetSystemByIdResponse, IdParams>) => {
  const system = await systemService.getById(Number(ctx.params.id));
  ctx.body = system;
};
getSystemById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

const createSystem = async (ctx: KoaContext<CreateSystemResponse, void, CreateSystemRequest>) => {
  const system = await systemService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = system;
};
createSystem.validationScheme = {
  body: {
    name: Joi.string().max(255),
  },
};

const updateSystem = async (ctx: KoaContext<UpdateSystemResponse, IdParams, UpdateSystemRequest>) => {
  const system = await systemService.updateById(Number(ctx.params.id), ctx.request.body);
  ctx.body = system;
};
updateSystem.validationScheme = {
  params: { id: Joi.number().integer().positive() },
  body: {
    name: Joi.string().max(255),
  },
};

const deleteSystem = async (ctx: KoaContext<void, IdParams>) => {
  await systemService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};
deleteSystem.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/systems',
  });

  router.use(requireAuthentication);

  router.get('/', validate(getAllSystems.validationScheme), getAllSystems);
  router.get('/:id', validate(getSystemById.validationScheme), getSystemById);
  router.post('/', validate(createSystem.validationScheme), createSystem);
  router.put('/:id', validate(updateSystem.validationScheme), updateSystem);
  router.delete('/:id', validate(deleteSystem.validationScheme), deleteSystem);

  parent.use(router.routes()).use(router.allowedMethods());
};
