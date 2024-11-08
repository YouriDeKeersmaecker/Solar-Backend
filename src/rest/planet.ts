import Router from '@koa/router';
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

const getAllPlanets = async (ctx: KoaContext<GetAllPlanetsResponse>) => {
  ctx.body = {
    items: await planetService.getAll(),
  };
};

const createPlanet = async (ctx: KoaContext<CreatePlanetResponse, void, CreatePlanetRequest>) => {
  const newPlanet = await planetService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = newPlanet;
};

const getPlanetById = async (ctx: KoaContext<GetPlanetByIdResponse, IdParams>) => {
  ctx.body = await planetService.getById(Number(ctx.params.planetId));
};

const updatePlanet = async (ctx: KoaContext<UpdatePlanetResponse, IdParams, UpdatePlanetRequest>) => {
  ctx.body = await planetService.updateById(Number(ctx.params.planetId), ctx.request.body);
};

const deletePlanet = async (ctx: KoaContext<void, IdParams>) => {
  await planetService.deleteById(Number(ctx.params.planetId));
  ctx.status = 204;
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/planets',
  });

  router.get('/', getAllPlanets);
  router.post('/', createPlanet);
  router.get('/:planetId', getPlanetById);
  router.put('/:planetId', updatePlanet);
  router.delete('/:planetId', deletePlanet);

  parent.use(router.routes()).use(router.allowedMethods());
};
