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
 * @apiDefine AuthHeader
 * @apiHeader {String} Authorization Bearer token for API access.
 * @apiHeaderExample {json} Header Example:
 *    {
 *      "Authorization": "your-access-token"
 *    }
 */

/**
 * @apiDefine UnauthorizedError
 * @apiError {String} message Error message.
 * @apiErrorExample {json} Unauthorized:
 * HTTP/1.1 401 Unauthorized
 * {
 *   "message": "Authorization token is missing or invalid."
 * }
 */

/**
 * @api {get} /planets Get All Planets
 * @apiName GetAllPlanets
 * @apiGroup Planet
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 *
 * @apiSuccess {Object[]} items List of planets.
 * @apiSuccess {Number} items.id ID of the Planet.
 * @apiSuccess {String} items.name Name of the Planet.
 * @apiSuccess {Boolean} items.livable Indicates if the planet is livable.
 * @apiSuccess {Number} items.oxygenLevels The oxygen levels of the planet.
 * @apiSuccess {Number} items.systemId The ID of the system the planet belongs to.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "items": [
 *       {
 *         "id": 1,
 *         "name": "Earth",
 *         "livable": true,
 *         "oxygenLevels": 21
 *         "systemId": 1
 *       },
 *       {
 *         "id": 2,
 *         "name": "Mars",
 *         "livable": false,
 *         "oxygenLevels": 0
 *         "systemId": 1
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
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
 * @apiUse AuthHeader
 * 
 * @apiBody {String} name Planet name. Must be unique.
 * @apiBody {Boolean} livable Indicates if conditions on the planet are livable.
 * @apiBody {Number} oxygenLevels The oxygen level on the planet (percentage).
 * @apiBody {Number} systemId The ID of the system the planet belongs to.
 * @apiBody {Number[]} resourceIds Array of related resource IDs.
 *  Each ID must correspond to an existing resource in the database.
 *
 * @apiExample {json} Request Body Example:
 *   {
 *     "name": "Mars",
 *     "livable": false,
 *     "oxygenLevels": 0  ,
 *     "systemId": 1,
 *     "resourceIds": [1, 2]
 *   }
 * @apiSuccess {Object} planet The newly created planet.
 * @apiSuccess {Number} planet.id The newly created planet's ID.
 * @apiSuccess {String} planet.name Planet name.
 * @apiSuccess {Boolean} planet.livable Indicates if the planet is livable.
 * @apiSuccess {Number} planet.oxygenLevels The oxygen levels of the planet.
 * @apiSuccess {Number} planet.systemId The ID of the system the planet belongs to.
 * @apiSuccess {Object[]} planet.resources List of associated resources.
 * @apiSuccess {Number} planet.resources.id Resource ID.
 * @apiSuccess {String} planet.resources.name Resource name.
 * @apiSuccess {Boolean} planet.resources.hazardous Indicates if the resource is hazardous.
 * @apiSuccess {String} planet.resources.type Type of resource (e.g., "gas", "liquid").
 *
 * @apiSuccessExample {json} Success Response Example:
 *   HTTP/1.1 201 Created
 *   {
 *     "id": 4,
 *     "name": "Mars",
 *     "livable": false,
 *     "oxygenLevels": 0,
 *     "systemId": 1,
 *     "resources": [
 *       {
 *         "id": 2,
 *         "name": "Iron",
 *         "hazardous": false,
 *         "type": "solid"
 *       },
 *       {
 *         "id": 1,
 *         "name": "Water",
 *         "hazardous": false,
 *         "type": "liquid"
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
 */
const createPlanet = async (ctx: KoaContext<CreatePlanetResponse, void, CreatePlanetRequest>) => {
  const newPlanet = await planetService.create(ctx.request.body);
  ctx.body = newPlanet;
  ctx.status = 201;
};
createPlanet.validationScheme = {
  body: {
    name: Joi.string(),
    livable: Joi.boolean(),
    oxygenLevels: Joi.number().min(0),
    systemId: Joi.number().integer().positive(),
    resourceIds: Joi.array().items(Joi.number()),
  },
};

/**
 * @api {get} /planets/:id Get Planet by ID
 * @apiName GetPlanetById
 * @apiGroup Planet
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 *
 * @apiParam {Number} id The unique ID of the planet.
 *
 * @apiSuccess {Number} id Planet ID.
 * @apiSuccess {String} name Planet name.
 * @apiSuccess {Boolean} livable Indicates if the planet is livable.
 * @apiSuccess {Number} oxygenLevels The oxygen levels of the planet.
 * @apiSuccess {Number} systemId The ID of the system the planet belongs to.
 * @apiSuccess {Object[]} resources List of associated resources.
 * @apiSuccess {Number} resources.id Resource ID.
 * @apiSuccess {String} resources.name Resource name.
 * @apiSuccess {Boolean} resources.hazardous Indicates if the resource is hazardous.
 * @apiSuccess {String} resources.type Type of resource (e.g., "gas", "liquid").
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 1,
 *     "name": "Earth",
 *     "livable": true,
 *     "oxygenLevels": 21,
 *     "systemId": 1,
 *     "resources": [
 *       {
 *         "id": 2,
 *         "name": "Iron",
 *         "hazardous": false,
 *         "type": "solid"
 *       },
 *       {
 *         "id": 1,
 *         "name": "Water",
 *         "hazardous": false,
 *         "type": "liquid"
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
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
 * @apiUse AuthHeader
 *
 * @apiParam {Number} id The unique ID of the planet to update.
 * 
 * @apiBody {Object} planet Updated planet data.
 * @apiBody {String} planet.name Planet name.
 * @apiBody {Boolean} planet.livable Indicates if the planet is livable.
 * @apiBody {Number} planet.oxygenLevels The oxygen levels of the planet.
 * @apiBody {Number} planet.systemId The ID of the system the planet belongs to.
 * @apiBody {Number[]} planet.resourceIds Array of related resource IDs.
 * 
 * 
 * @apiExample {json} Request Example:
 *   HTTP/1.1 200 OK
 *   {
 *     "name": "Mars 2",
 *     "livable": false,
 *     "oxygenLevels": 18,
 *     "systemId": 1,
 *     "resourceIds": [1, 3]
 *   }
 * 
 * @apiSuccess {Object} planet Updated planet data.
 * @apiSuccess {Number} planet.id Updated planet ID.
 * @apiSuccess {String} planet.name Updated planet name.
 * @apiSuccess {Boolean} planet.livable Updated planet livable status.
 * @apiSuccess {Number} planet.oxygenLevels Updated oxygen levels of the planet.
 * @apiSuccess {Number} planet.systemId Updated system ID.
 * @apiSuccess {Object[]} planet.resources List of associated resources.
 * @apiSuccess {Number} planet.resources.id Resource ID.
 * @apiSuccess {String} planet.resources.name Resource name.
 * @apiSuccess {Boolean} planet.resources.hazardous Indicates if the resource is hazardous.
 * @apiSuccess {String} planet.resources.type Type of resource (e.g., "gas", "liquid").
 *
 * @apiSuccessExample {json} Success Response Example:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 1,
 *     "name": "Earth",
 *     "livable": true,
 *     "oxygenLevels": 22,
 *     "systemId": 1,
 *     "resources": [
 *       {
 *         "id": 1,
 *         "name": "Water"
 *         "hazardous": false,
 *         "type": "liquid"
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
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
    livable: Joi.boolean(),
    oxygenLevels: Joi.number().min(0),
    systemId: Joi.number().integer().positive(),
    resourceIds: Joi.array().items(Joi.number()),
  },
};

/**
 * @api {delete} /planets/:id Delete Planet
 * @apiName DeletePlanet
 * @apiGroup Planet
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 *
 * @apiParam {Number} id The unique ID of the planet to delete.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 204 No Content
 * @apiUse UnauthorizedError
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
