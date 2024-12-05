import Router from '@koa/router';
import Joi from 'joi';
import * as planetService from '../service/planet'; // Adjust the path according to your file structure
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  CreatePlanetRequest,
  CreatePlanetResponse,
  GetAllPlanetsResponse,
  GetPlanetByIdResponse,
  UpdatePlanetRequest,
  UpdatePlanetResponse,
} from '../types/planet';
import type { IdParams } from '../types/common';
import validate from '../core/validation';
import { requireAuthentication } from '../core/auth';

const getAllPlanets = async (ctx: KoaContext<GetAllPlanetsResponse>) => {
  ctx.body = {
    items: await planetService.getAll(),
  };
};
getAllPlanets.validationScheme = null;

const createPlanet = async (ctx: KoaContext<CreatePlanetResponse, void, CreatePlanetRequest>) => {
  const newPlanet = await planetService.create(ctx.request.body);
  ctx.body = newPlanet;
  ctx.status = 201;
};
createPlanet.validationScheme = {
  body: {
    name: Joi.string(),
    type: Joi.string(),
    hazardous: Joi.boolean(),
    resources: Joi.array().items(Joi.number()),
  },
};

const getPlanetById = async (ctx: KoaContext<GetPlanetByIdResponse, IdParams>) => {
  ctx.body = await planetService.getById(Number(ctx.params.planetId));
};
getPlanetById.validationScheme = {
  params: {
    planetId: Joi.number().integer().positive(),
  },
};

const updatePlanet = async (ctx: KoaContext<UpdatePlanetResponse, IdParams, UpdatePlanetRequest>) => {
  ctx.body = await planetService.updateById(Number(ctx.params.planetId), ctx.request.body);
};
updatePlanet.validationScheme = {
  params: {
    planetId: Joi.number().integer().positive(),
  },
  body: {
    name: Joi.string(),
    type: Joi.string(),
    hazardous: Joi.boolean(),
    resources: Joi.array().items(Joi.number()),
  },
};

const deletePlanet = async (ctx: KoaContext<void, IdParams>) => {
  await planetService.deleteById(Number(ctx.params.planetId));
  ctx.status = 204;
};
deletePlanet.validationScheme = {
  params: {
    planetId: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/planets',
  });

  router.use(requireAuthentication);
  
  router.get('/', validate(getAllPlanets.validationScheme), getAllPlanets);
  router.get('/:id', validate(getPlanetById.validationScheme), getPlanetById);
  router.post('/', validate(createPlanet.validationScheme), createPlanet);
  router.put('/:id', validate(updatePlanet.validationScheme), updatePlanet);
  router.delete('/:id', validate(deletePlanet.validationScheme), deletePlanet);

  parent.use(router.routes()).use(router.allowedMethods());
};
