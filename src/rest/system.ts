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
 * @api {get} /systems Get all systems
 * @apiName GetAllSystems
 * @apiGroup Systems
 * @apiUse AuthHeader
 * 
 * @apiSuccess {Object[]} items List of systems.
 * @apiSuccess {Number} items.id Unique ID of the system.
 * @apiSuccess {String} items.name Name of the system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "items": [
 *        {
 *          "id": 1,
 *          "name": "Milky Way"
 *        },
 *        {
 *          "id": 2,
 *          "name": "Andromeda"
 *        }
 *      ]
 *    }
 * 
 * @apiUse UnauthorizedError
 */
const getAllSystems = async (ctx: KoaContext<GetAllSystemsResponse>) => {
  const systems = await systemService.getAll();
  ctx.body = {
    items: systems,
  };
};
getAllSystems.validationScheme = null;

/**
 * @api {get} /systems/:id Get a system by ID
 * @apiName GetSystemById
 * @apiGroup Systems
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Unique ID of the system.
 * 
 * @apiSuccess {Object} system System information.
 * @apiSuccess {Number} system.id Unique ID of the system.
 * @apiSuccess {String} system.name Name of the system.
 * @apiSuccess {Object[]} system.stars List of stars in the system.
 * @apiSuccess {Number} system.stars.id Unique ID of the star.
 * @apiSuccess {String} system.stars.name Name of the star.
 * @apiSuccess {String} system.stars.class Classification of the star.
 * @apiSuccess {Object[]} system.planets List of planets in the system.
 * @apiSuccess {Number} system.planets.id Unique ID of the planet.
 * @apiSuccess {String} system.planets.name Name of the planet.
 * @apiSuccess {Boolean} system.planets.livable Whether the planet is livable.
 * @apiSuccess {Number} system.planets.oxygenLevels Percentage of oxygen levels on the planet.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "id": 1,
 *      "name": "Milky Way",
 *      "stars": [
 *        {
 *          "id": 1,
 *          "name": "Alpha Centauri",
 *          "class": "G-type"
 *        },
 *        {
 *          "id": 4,
 *          "name": "THE SUN",
 *          "class": "AAA"
 *        }
 *      ],
 *      "planets": [
 *        {
 *          "id": 1,
 *          "name": "Earth",
 *          "livable": true,
 *          "oxygenLevels": 21
 *        },
 *        {
 *          "id": 2,
 *          "name": "Mars",
 *          "livable": false,
 *          "oxygenLevels": 0
 *        }
 *      ]
 *    }
 * 
 * @apiError {String} NotFound The system with the given ID was not found.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 404 Not Found
 *    {
 *      "message": "System not found."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
const getSystemById = async (ctx: KoaContext<GetSystemByIdResponse, IdParams>) => {
  const system = await systemService.getById(Number(ctx.params.id));
  ctx.body = system;
};
getSystemById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {post} /systems Create a new system
 * @apiName CreateSystem
 * @apiGroup Systems
 * @apiUse AuthHeader
 * 
 * @apiBody {String} name Name of the system.
 * 
 * @apiExample {json} Example Request Body:
 *    {
 *      "name": "Triangulum"
 *    }
 * 
 * @apiSuccess {Object} system The created system.
 * @apiSuccess {Number} system.id Unique ID of the created system.
 * @apiSuccess {String} system.name Name of the created system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 201 Created
 *    {
 *      "id": 3,
 *      "name": "Triangulum"
 *    }
 * 
 * @apiError {String} BadRequest Invalid or missing data.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 400 Bad Request
 *    {
 *      "message": "Invalid system name."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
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

/**
 * @api {put} /systems/:id Update an existing system
 * @apiName UpdateSystem
 * @apiGroup Systems
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Unique ID of the system.
 * @apiBody {String} name Name of the system.
 * 
 * @apiExample {json} Example Request Body:
 *    {
 *      "name": "Milky Way Galaxy"
 *    }
 * 
 * @apiSuccess {Object} system The updated system.
 * @apiSuccess {Number} system.id Unique ID of the system.
 * @apiSuccess {String} system.name Updated name of the system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "id": 1,
 *      "name": "Milky Way Galaxy"
 *    }
 * 
 * @apiError {String} BadRequest Invalid or missing data.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 400 Bad Request
 *    {
 *      "message": "Invalid system name."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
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

/**
 * @api {delete} /systems/:id Delete a system
 * @apiName DeleteSystem
 * @apiGroup Systems
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Unique ID of the system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 204 No Content
 * 
 * @apiError NotFound The system with the given ID was not found.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 404 Not Found
 *    {
 *      "message": "System not found."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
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
