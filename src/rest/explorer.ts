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

const getAllExplorers = async (ctx: KoaContext<GetAllExplorersResponse>) => {
  ctx.body = {
    items: await explorerService.getAll(),
  };
};

const createExplorer = async (ctx: KoaContext<CreateExplorerResponse, void, CreateExplorerRequest>) => {
  const newExplorer = await explorerService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = newExplorer;
};

const getExplorerById = async (ctx: KoaContext<GetExplorerByIdResponse, IdParams>) => {
  ctx.body = await explorerService.getById(Number(ctx.params.explorerId));
};

const updateExplorer = async (ctx: KoaContext<UpdateExplorerResponse, IdParams, UpdateExplorerRequest>) => {
  ctx.body = await explorerService.updateById(Number(ctx.params.explorerId), ctx.request.body);
};

const deleteExplorer = async (ctx: KoaContext<void, IdParams>) => {
  await explorerService.deleteById(Number(ctx.params.explorerId));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/explorers',
  });

  router.get('/', getAllExplorers);
  router.post('/', createExplorer);
  router.get('/:explorerId', getExplorerById);
  router.put('/:explorerId', updateExplorer);
  router.delete('/:explorerId', deleteExplorer);

  parent.use(router.routes()).use(router.allowedMethods());
};
