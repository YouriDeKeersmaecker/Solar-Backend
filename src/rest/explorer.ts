import Router from '@koa/router';
import * as explorerService from '../service/explorer';
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  CreateExplorerRequest,
  CreateExplorerResponse,
  GetAllExplorersResponse,
  GetExplorerByIdResponse,
  UpdateExplorerRequest,
  UpdateExplorerResponse,
} from '../types/explorer';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';

const getAllExplorers = async (ctx: KoaContext<GetAllExplorersResponse>) => {
  ctx.body = {items: await explorerService.getAll()};
};
getAllExplorers.validationScheme = null;

const createExplorer = async (ctx: KoaContext<CreateExplorerResponse, void, CreateExplorerRequest>) => {
  const newExplorer = await explorerService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = newExplorer;
};
createExplorer.validationScheme = {
  body: {
    name: Joi.string(),
    height: Joi.number().integer().positive(),
    weight: Joi.number().integer().positive(),
    systemId: Joi.number().integer().positive(),
  },
};

const getExplorerById = async (ctx: KoaContext<GetExplorerByIdResponse, IdParams>) => {
  ctx.body = await explorerService.getById(Number(ctx.params.explorerId));
};
getExplorerById.validationScheme = {
  params: {
    explorerId: Joi.number().integer().positive(),
  },
};

const updateExplorer = async (ctx: KoaContext<UpdateExplorerResponse, IdParams, UpdateExplorerRequest>) => {
  ctx.body = await explorerService.updateById(Number(ctx.params.explorerId), ctx.request.body);
};
updateExplorer.validationScheme = {
  params: { explorerId: Joi.number().integer().positive() },
  body: {
    name: Joi.string(),
    height: Joi.number().integer().positive(),
    weight: Joi.number().integer().positive(),
    systemId: Joi.number().integer().positive(),
  },
};

const deleteExplorer = async (ctx: KoaContext<void, IdParams>) => {
  await explorerService.deleteById(Number(ctx.params.explorerId));
  ctx.status = 204;
};
deleteExplorer.validationScheme = {
  params: {
    explorerId: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/explorers',
  });

  router.get('/', validate(getAllExplorers.validationScheme), getAllExplorers);
  router.post('/', validate(createExplorer.validationScheme), createExplorer);
  router.get('/:explorerId', validate(getExplorerById.validationScheme), getExplorerById);
  router.put('/:explorerId', validate(updateExplorer.validationScheme), updateExplorer);
  router.delete('/:explorerId', validate(deleteExplorer.validationScheme), deleteExplorer);

  parent.use(router.routes()).use(router.allowedMethods());
};
