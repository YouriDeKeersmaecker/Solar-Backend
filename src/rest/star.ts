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
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication } from '../core/auth';

const getAllStars = async (ctx: KoaContext<GetAllStarsResponse>) => {
  const stars = await starService.getAll();
  ctx.body = {
    items: stars,
  };
};
getAllStars.validationScheme = null;

const getStarById = async (ctx: KoaContext<GetStarByIdResponse, IdParams>) => {
  const star = await starService.getById(Number(ctx.params.starId));
  ctx.body = star;
};
getStarById.validationScheme = {
  params: {
    starId: Joi.number().integer().positive(),
  },
};

const createStar = async (ctx: KoaContext<CreateStarResponse, void, CreateStarRequest>) => {
  const star = await starService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = star;
};
createStar.validationScheme = {
  body: {
    name: Joi.string(),
    class: Joi.string(),
    systemId: Joi.number().integer().positive(),
  },
};

const updateStar = async (ctx: KoaContext<UpdateStarResponse, IdParams, UpdateStarRequest>) => {
  const star = await starService.updateById(Number(ctx.params.starId), ctx.request.body);
  ctx.body = star;
};
updateStar.validationScheme = {
  params: { starId: Joi.number().integer().positive() },
  body: {
    name: Joi.string(),
    class: Joi.string(),
    systemId: Joi.number().integer().positive(),
  },
};

const deleteStar = async (ctx: KoaContext<void, IdParams>) => {
  await starService.deleteById(Number(ctx.params.starId));
  ctx.status = 204;
};
deleteStar.validationScheme = {
  params: {
    starId: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/stars',
  });

  router.use(requireAuthentication);

  router.get('/', validate(getAllStars.validationScheme), getAllStars);
  router.post('/', validate(createStar.validationScheme), createStar);
  router.get('/:starId', validate(getStarById.validationScheme), getStarById);
  router.put('/:starId', validate(updateStar.validationScheme), updateStar);
  router.delete('/:starId', validate(deleteStar.validationScheme), deleteStar);

  parent.use(router.routes()).use(router.allowedMethods());
};
