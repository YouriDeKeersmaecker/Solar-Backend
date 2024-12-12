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

/**
 * @api {get} /planets Get All Planets
 * @apiName GetAllPlanets
 * @apiGroup Planet
 * @apiPermission Authenticated
 *
 * @apiSuccess {Object[]} items List of planets.
 * @apiSuccess {Number} ID of the Planet.
 * @apiSuccess {String} Name of the Planet.
 * @apiSuccess {String} Type of the Planet.
 * @apiSuccess {Boolean} Indicates if the planet is hazardous.
 * @apiSuccess {Object[]} List of resources available on the planet.
 */
const getAllPlanets = async (ctx: KoaContext<GetAllPlanetsResponse>) => {
  ctx.body = {
    items: await planetService.getAll(),
  };
};
getAllPlanets.validationScheme = null;

/**
 * @api {post} /planets Create a New Planet
 * @apiName CreatePlanet
 * @apiGroup Planet
 * @apiPermission Authenticated
 *
 * @apiBody {String} name Planet name.
 * @apiBody {String} type Planet type.
 * @apiBody {Boolean} hazardous Indicates if the planet is hazardous.
 * @apiBody {Number[]} [resources] Array of related resource IDs.
 *
 * @apiSuccess {Number} id The newly created planet's ID.
 * @apiSuccess {String} name Planet name.
 * @apiSuccess {String} type Planet type.
 * @apiSuccess {Boolean} hazardous Indicates if the planet is hazardous.
 * @apiSuccess {Object[]} resources List of associated resources.
 */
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

/**
 * @api {get} /planets/:id Get Planet by ID
 * @apiName GetPlanetById
 * @apiGroup Planet
 * @apiPermission Authenticated
 *
 * @apiParam {Number} id The unique ID of the planet.
 *
 * @apiSuccess {Number} id Planet ID.
 * @apiSuccess {String} name Planet name.
 * @apiSuccess {String} type Planet type.
 * @apiSuccess {Boolean} hazardous Indicates if the planet is hazardous.
 * @apiSuccess {Object[]} resources List of associated resources.
 */
const getPlanetById = async (ctx: KoaContext<GetPlanetByIdResponse, IdParams>) => {
  ctx.body = await planetService.getById(Number(ctx.params.id));
};
getPlanetById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {put} /planets/:id Update Planet
 * @apiName UpdatePlanet
 * @apiGroup Planet
 * @apiPermission Authenticated
 *
 * @apiParam {Number} id The unique ID of the planet to update.
 *
 * @apiBody {String} [name] Planet name.
 * @apiBody {String} [type] Planet type.
 * @apiBody {Boolean} [hazardous] Indicates if the planet is hazardous.
 * @apiBody {Number[]} [resources] Array of related resource IDs.
 *
 * @apiSuccess {Number} id Updated planet ID.
 * @apiSuccess {String} name Updated planet name.
 * @apiSuccess {String} type Updated planet type.
 * @apiSuccess {Boolean} hazardous Indicates if the planet is hazardous.
 * @apiSuccess {Object[]} resources List of associated resources.
 */

const updatePlanet = async (ctx: KoaContext<UpdatePlanetResponse, IdParams, UpdatePlanetRequest>) => {
  ctx.body = await planetService.updateById(Number(ctx.params.id), ctx.request.body);
};
updatePlanet.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
  body: {
    name: Joi.string(),
    type: Joi.string(),
    hazardous: Joi.boolean(),
    resources: Joi.array().items(Joi.number()),
  },
};

/**
 * @api {delete} /planets/:id Delete Planet
 * @apiName DeletePlanet
 * @apiGroup Planet
 * @apiPermission Authenticated
 *
 * @apiParam {Number} id The unique ID of the planet to delete.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 204 No Content
 */
const deletePlanet = async (ctx: KoaContext<void, IdParams>) => {
  await planetService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};
deletePlanet.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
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
