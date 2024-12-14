import Router from '@koa/router';
import * as resourceService from '../service/resource'; // Adjust the path according to your file structure
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  CreateResourceRequest,
  CreateResourceResponse,
  GetAllResourcesResponse,
  GetResourceByIdResponse,
  UpdateResourceRequest,
  UpdateResourceResponse,
} from '../types/resource';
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
 * @api {get} /resources Get All Resources
 * @apiName GetAllResources
 * @apiGroup Resource
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 *
 * @apiSuccess {Object[]} items List of resources.
 * @apiSuccess {Number} items.id ID of the Resource.
 * @apiSuccess {String} items.name Name of the Resource.
 * @apiSuccess {Boolean} items.hazardous Indicates if the resource is hazardous.
 * @apiSuccess {String} items.type The type of the resource (e.g., gas, liquid).
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "items": [
 *       {
 *         "id": 1,
 *         "name": "Water",
 *         "hazardous": false,
 *         "type": "liquid"
 *       },
 *       {
 *         "id": 2,
 *         "name": "Sulfur",
 *         "hazardous": true,
 *         "type": "gas"
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
 */
const getAllResources = async (ctx: KoaContext<GetAllResourcesResponse>) => {
  ctx.body = {
    items: await resourceService.getAll(),
  };
};
getAllResources.validationScheme = null;

/**
 * @api {post} /resources Create a New Resource
 * @apiName CreateResource
 * @apiGroup Resource
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 * 
 * @apiBody {String} name Resource name.
 * @apiBody {Boolean} hazardous Indicates if the resource is hazardous.
 * @apiBody {String} type The type of the resource (e.g., gas, liquid).
 * @apiBody {Number[]} planetIds Array of related planet IDs.
 *
 * @apiExample {json} Request Body Example:
 *   {
 *     "name": "Iron",
 *     "hazardous": false,
 *     "type": "solid",
 *     "planetIds": [1, 2]
 *   }
 * @apiSuccess {Object} resource The newly created resource.
 * @apiSuccess {Number} resource.id The newly created resource's ID.
 * @apiSuccess {String} resource.name Resource name.
 * @apiSuccess {Boolean} resource.hazardous Indicates if the resource is hazardous.
 * @apiSuccess {String} resource.type The type of the resource (e.g., gas, liquid).
 * @apiSuccess {Object[]} resource.planets List of related planets.
 * @apiSuccess {Number} resource.planets.id Planet ID.
 * @apiSuccess {String} resource.planets.name Planet name.
 * @apiSuccess {Boolean} resource.planets.livable Indicates if the planet is habitable.
 * @apiSuccess {Number} resource.planets.oxygenLevels Oxygen levels on the planet.
 *
 * @apiSuccessExample {json} Success Response Example:
 *   HTTP/1.1 201 Created
 *   {
 *     "id": 3,
 *     "name": "Iron",
 *     "hazardous": false,
 *     "type": "solid",
 *     "planets": [
 *       {
 *            "id": 1,
 *            "name": "Earth"
 *            "livable": true
 *            "oxygenLevels": 21
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
 */
const createResource = async (ctx: KoaContext<CreateResourceResponse, void, CreateResourceRequest>) => {
  const newResource = await resourceService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = newResource;
};
createResource.validationScheme = {
  body: {
    name: Joi.string(),
    hazardous: Joi.boolean(),
    type: Joi.string(),
    planetIds: Joi.array().items(Joi.number()),
  },
};

/**
 * @api {get} /resources/:id Get Resource by ID
 * @apiName GetResourceById
 * @apiGroup Resource
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 *
 * @apiParam {Number} id The unique ID of the resource.
 * 
 * @apiSuccess {Object} resource The resource.
 * @apiSuccess {Number} resource.id Resource ID.
 * @apiSuccess {String} resource.name Resource name.
 * @apiSuccess {Boolean} resource.hazardous Indicates if the resource is hazardous.
 * @apiSuccess {String} resource.type The type of the resource (e.g., gas, liquid).
 * @apiSuccess {Object[]} resource.planets List of related planets.
 * @apiSuccess {Number} resource.planets.id Planet ID.
 * @apiSuccess {String} resource.planets.name Planet name.
 * @apiSuccess {Boolean} resource.planets.livable Indicates if the planet is habitable.
 * @apiSuccess {Number} resource.planets.oxygenLevels Oxygen levels on the planet.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 1,
 *     "name": "Water",
 *     "hazardous": false,
 *     "type": "liquid",
 *     "planets": [
 *       {
 *            "id": 1,
 *            "name": "Earth"
 *            "livable": true
 *            "oxygenLevels": 21
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
 */
const getResourceById = async (ctx: KoaContext<GetResourceByIdResponse, IdParams>) => {
  ctx.body = await resourceService.getById(Number(ctx.params.id));
};
getResourceById.validationScheme = {
  params: {
    id: Joi.number(),
  },
};

/**
 * @api {put} /resources/:id Update Resource
 * @apiName UpdateResource
 * @apiGroup Resource
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 *
 * @apiParam {Number} id The unique ID of the resource to update.
 * 
 * @apiBody {String} name Resource name.
 * @apiBody {Boolean} hazardous Indicates if the resource is hazardous.
 * @apiBody {String} type The type of the resource (e.g., gas, liquid).
 * @apiBody {Number[]} planetIds Array of related planet IDs.
 * 
 * @apiExample {json} Request Example:
 *   HTTP/1.1 200 OK
 *   {
 *     "name": "Iron",
 *     "hazardous": true,
 *     "type": "solid",
 *     "planetIds": [1, 3]
 *   }
 * @apiSuccess {Object} resource Updated resource details.
 * @apiSuccess {Number} resource.id Updated resource ID.
 * @apiSuccess {String} resource.name Updated resource name.
 * @apiSuccess {Boolean} resource.hazardous Updated hazardous status.
 * @apiSuccess {String} resource.type Updated resource type.
 * @apiSuccess {Object[]} resource.planets List of related planets.
 * @apiSuccess {Number} resource.planets.id Planet ID.
 * @apiSuccess {String} resource.planets.name Planet name.
 * @apiSuccess {Boolean} resource.planets.livable Indicates if the planet is habitable.
 * @apiSuccess {Number} resource.planets.oxygenLevels Oxygen levels on the planet.
 *
 * @apiSuccessExample {json} Success Response Example:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 2,
 *     "name": "Sulfur",
 *     "hazardous": true,
 *     "type": "gas",
 *     "planets": [
 *       {
 *            "id": 1,
 *            "name": "Earth"
 *            "livable": true
 *            "oxygenLevels": 21
 *       }
 *     ]
 *   }
 * @apiUse UnauthorizedError
 */
const updateResource = async (ctx: KoaContext<UpdateResourceResponse, IdParams, UpdateResourceRequest>) => {
  ctx.body = await resourceService.updateById(Number(ctx.params.id), ctx.request.body);
};
updateResource.validationScheme = {
  params: {
    id: Joi.number(),
  },
  body: {
    name: Joi.string(),
    hazardous: Joi.boolean(),
    type: Joi.string(),
    planetIds: Joi.array().items(Joi.number()),
  },
};

/**
 * @api {delete} /resources/:id Delete Resource
 * @apiName DeleteResource
 * @apiGroup Resource
 * @apiPermission Authenticated
 * @apiUse AuthHeader
 *
 * @apiParam {Number} id The unique ID of the resource to delete.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 204 No Content
 * @apiUse UnauthorizedError
 */
const deleteResource = async (ctx: KoaContext<void, IdParams>) => {
  await resourceService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};
deleteResource.validationScheme = { 
  params: {
    id: Joi.number(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/resources',
  });

  router.use(requireAuthentication);

  router.get('/', validate(getAllResources.validationScheme), getAllResources);
  router.post('/', validate(createResource.validationScheme), createResource);
  router.get('/:id', validate(getResourceById.validationScheme), getResourceById);
  router.put('/:id', validate(updateResource.validationScheme), updateResource);
  router.delete('/:id', validate(deleteResource.validationScheme), deleteResource);

  parent.use(router.routes()).use(router.allowedMethods());
};
