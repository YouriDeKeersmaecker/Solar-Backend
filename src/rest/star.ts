import Router from '@koa/router';
import * as starService from '../service/star';
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  CreateStarRequest,
  CreateStarResponse,
  GetAllStarsResponse,
  GetStarByIdResponse,
  UpdateStarRequest,
  UpdateStarResponse,
} from '../types/star';
import type { IdParams } from '../types/common';

const getAllStars = async (ctx: KoaContext<GetAllStarsResponse>) => {
  const stars = await starService.getAll();
  ctx.body = {
    items: stars,
  };
};

const getStarById = async (ctx: KoaContext<GetStarByIdResponse, IdParams>) => {
  const star = await starService.getById(Number(ctx.params.starId));
  ctx.body = star;
};

const createStar = async (ctx: KoaContext<CreateStarResponse, void, CreateStarRequest>) => {
  const star = await starService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = star;
};

const updateStar = async (ctx: KoaContext<UpdateStarResponse, IdParams, UpdateStarRequest>) => {
  const star = await starService.updateById(Number(ctx.params.starId), ctx.request.body);
  ctx.body = star;
};

const deleteStar = async (ctx: KoaContext<void, IdParams>) => {
  await starService.deleteById(Number(ctx.params.starId));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/stars',
  });

  router.get('/', getAllStars);
  router.get('/:starId', getStarById);
  router.post('/', createStar);
  router.put('/:starId', updateStar);
  router.delete('/:starId', deleteStar);

  parent.use(router.routes()).use(router.allowedMethods());
};
