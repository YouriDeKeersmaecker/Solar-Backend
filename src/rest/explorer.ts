import Router from '@koa/router';
import * as explorerService from '../service/explorer';
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  RegisterExplorerRequest,
  GetAllExplorersResponse,
  GetExplorerByIdResponse,
  UpdateExplorerRequest,
  UpdateExplorerResponse,
  LoginResponse,
  GetExplorerRequest,
} from '../types/explorer';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication, makeRequireRole, authDelay } from '../core/auth'; 
import Role from '../core/roles'; 
import type { Next } from 'koa';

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

const checkExplorerId = (ctx: KoaContext<unknown, GetExplorerRequest>, next: Next) => {
  const { explorerId, roles } = ctx.state.session;
  const { id } = ctx.params;

  if (id !== 'me' && id !== explorerId && !roles.includes(Role.ADMIN)) {
    return ctx.throw(
      403,
      'You are not allowed to view this explorer\'s information',
      { code: 'FORBIDDEN' },
    );
  }
  return next();
};

/**
 * @api {get} /explorers Get all explorers
 * @apiName GetAllExplorers
 * @apiGroup Explorer
 * @apiPermission admin
 * @apiUse AuthHeader
 * 
 * @apiSuccess {Object[]} items List of explorers.
 * @apiSuccess {number} items.id Explorer's unique identifier.
 * @apiSuccess {String} items.name Explorer's name.
 * @apiSuccess {String} items.email Explorer's email address.
 * @apiSuccess {number} items.height Explorer's height in centimeters.
 * @apiSuccess {number} items.weight Explorer's weight in kilograms.
 * @apiSuccess {Object} items.system The system the explorer belongs to.
 * @apiSuccess {number} items.system.id System's unique identifier.
 * @apiSuccess {String} items.system.name System's name.
 * 
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * {
 *   "items": [
 *     {
 *       "id": "123",
 *       "name": "John Doe",
 *       "height": 190,
 *       "weight": 80, 
 *       "email":  "test.user@hogent.be"
 *       "system": {
 *         "id": 1,
 *         "name": "Milky Way"
 *       }
 *     },
 *     {
 *       "id": "124",
 *       "name": "Jane Smith",
 *       "height": 178,
 *       "weight": 65, 
 *       "email":  "test.user@hogent.be"
 *       "system": {
 *         "id": 2,
 *         "name": "Andromeda"
 *       }
 *     }
 *   ]
 * }
 * 
 * @apiUse UnauthorizedError
 */
const getAllExplorers = async (ctx: KoaContext<GetAllExplorersResponse>) => {
  const explorers = await explorerService.getAll();
  ctx.body = { items: explorers };
};
getAllExplorers.validationScheme = null;

/**
 * @api {get} /explorers/:id Get explorer by ID
 * @apiName GetExplorerById
 * @apiGroup Explorer
 * @apiPermission AuthenticatedPermission
 * 
 * @apiUse AuthHeader
 * @apiParam {Number|String} id Explorer's ID or 'me'.
 * 
 * @apiSuccess {Object} explorer The explorer object.
 * @apiSuccess {number} explorer.id Explorer's unique identifier.
 * @apiSuccess {String} explorer.name Explorer's name.
 * @apiSuccess {String} explorer.email Explorer's email.
 * @apiSuccess {number} explorer.height Explorer's height in cm.
 * @apiSuccess {number} explorer.weight Explorer's weight in kg.
 * @apiSuccess {Object} explorer.system The system the explorer belongs to.
 * @apiSuccess {number} explorer.system.id System's unique identifier.
 * @apiSuccess {String} explorer.system.name System's name.
 * 
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 *      {
 *       "id": "123",
 *       "name": "John Doe",
 *       "height": 190,
 *       "weight": 80, 
 *       "email":  "test.user@hogent.be"
 *       "system": {
 *         "id": 1,
 *         "name": "Milky Way"
 *       }
 * 
 * 
 * @apiUse UnauthorizedError
 */
const getExplorerById = async (ctx: KoaContext<GetExplorerByIdResponse, GetExplorerRequest>) => {
  const user = await explorerService.getById(
    ctx.params.id === 'me' ? ctx.state.session.explorerId : ctx.params.id,
  );
  ctx.status = 200;
  ctx.body = user;
};
getExplorerById.validationScheme = {
  params: {
    id: Joi.alternatives().try(
      Joi.number().integer().positive(),
      Joi.string().valid('me'),
    ),
  },
};

/**
 * @api {post} /explorers Register a new explorer
 * @apiName RegisterExplorer
 * @apiGroup Explorer
 * 
 * @apiBody {String} name Explorer's name.
 * @apiBody {Number} height Explorer's height.
 * @apiBody {Number} weight Explorer's weight.
 * @apiBody {String} email Explorer's email.
 * @apiBody {String} password Explorer's password.
 * @apiBody {Number} systemId Explorer's system ID.
 * 
 * @apiExample {json} Request-Example:
 *    {
 *      "name": "New User",
 *      "height": 190,
 *      "weight": 80,
 *      "email": "new.user@hogent.be",
 *      "password": "123456789101112",
 *      "systemId": 1
 *    }
 * 
 * @apiSuccess {String} token Authentication token.
 * 
 * @apiSuccessExample {json} Success-Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "token": "token-value"
 *    }
 * 
 * @apiErrorExample {json} Bad Request:
 *    HTTP/1.1 400 Bad Request
 *    {
 *      "code": "VALIDATION_FAILED",
 *      "message": "Validation failed, check details for more information",
 *      "details": {
 *        "body": {
 *          "height": [
 *            {
 *              "type": "any.required",
 *              "message": "\"height\" is required"
 *            }
 *          ]
 *        }
 *      }
 *    } 
 * 
 */
const registerExplorer = async (ctx: KoaContext<LoginResponse, void, RegisterExplorerRequest>) => {
  const token = await explorerService.register(ctx.request.body); 
  ctx.status = 200;
  ctx.body = { token };
};
registerExplorer.validationScheme = {
  body: {
    name: Joi.string().max(255),
    height: Joi.number().integer().positive(),
    weight: Joi.number().integer().positive(),
    email: Joi.string().email(),
    password: Joi.string().min(12).max(128),
    systemId: Joi.number().integer().positive(),
  },
};

/**
 * @api {put} /explorers/:id Update explorer by ID
 * @apiName UpdateExplorer
 * @apiGroup Explorer
 * @apiPermission AuthenticatedPermission
 * 
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Explorer's ID.
 * 
 * @apiBody {String} [name] Explorer's name.
 * @apiBody {Number} [height] Explorer's height in centimeters.
 * @apiBody {Number} [weight] Explorer's weight in kilograms.
 * @apiBody {String} [email] Explorer's email address.
 * @apiBody {Number} [systemId] ID of the system the explorer belongs to.
 * 
 * @apiExample {json} Request-Example:
 * {
 *   "name": "John Doe",
 *   "height": 185,
 *   "weight": 78,
 *   "email": "john.doe@hogent.com",
 *   "systemId": 2
 * }
 * 
 * @apiSuccess {Object} user Updated explorer's data.
 * @apiSuccess {Number} user.id Explorer's unique identifier.
 * @apiSuccess {String} user.name Explorer's name.
 * @apiSuccess {Number} user.height Explorer's height in centimeters.
 * @apiSuccess {Number} user.weight Explorer's weight in kilograms.
 * @apiSuccess {String} user.email Explorer's email address.
 * @apiSuccess {Object} user.system The system the explorer belongs to.
 * @apiSuccess {Number} user.system.id System's unique identifier.
 * @apiSuccess {String} user.system.name System's name.
 * 
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": 123,
 *   "name": "John Doe",
 *   "height": 185,
 *   "weight": 78,
 *   "email": "john.doe@example.com",
 *   "system": {
 *     "id": 2,
 *     "name": "Andromeda"
 *   }
 * }
 * 
 * @apiError ValidationFailedError Validation failed, check details for more information.
 * 
 * @apiErrorExample {json} ValidationFailedError:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "Validation failed, check details for more information",
 *   "details": {
 *     "body": {
 *       "height": [
 *         {
 *           "type": "any.required",
 *           "message": "\"height\" is required"
 *         }
 *       ]
 *     }
 *   }
 * }
 * @apiUse UnauthorizedError
 */
const updateExplorer = async (ctx: KoaContext<UpdateExplorerResponse, IdParams, UpdateExplorerRequest>) => {
  ctx.body = await explorerService.updateById(Number(ctx.params.id), ctx.request.body);
  ctx.status = 200;
};
updateExplorer.validationScheme = {
  params: { id: Joi.number().integer().positive() },
  body: {
    name: Joi.string(),
    height: Joi.number().integer().positive(),
    weight: Joi.number().integer().positive(),
    email: Joi.string(),
    systemId: Joi.number().integer().positive(),
  },
};

/**
 * @api {delete} /explorers/:id Delete explorer by ID
 * @apiName DeleteExplorer
 * @apiGroup Explorer
 * @apiPermission authenticated
 * 
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Explorer's unique identifier.
 * 
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 204 No Content
 * 
 * @apiError ExplorerNotFound The explorer with the specified ID does not exist.
 * @apiErrorExample {json} ExplorerNotFound:
 *     HTTP/1.1 404 Not Found
 *     {
 *       "code": "NOT_FOUND",
 *       "message": "No explorer with this id exists"
 *     }
 * @apiUse UnauthorizedError
 */
const deleteExplorer = async (ctx: KoaContext<void, IdParams>) => {
  await explorerService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};
deleteExplorer.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/explorers',
  });

  router.post(
    '/',
    authDelay,
    validate(registerExplorer.validationScheme),
    registerExplorer,
  ); 

  const requireAdmin = makeRequireRole(Role.ADMIN); 

  router.get(
    '/',
    requireAuthentication, 
    requireAdmin, 
    validate(getAllExplorers.validationScheme),
    getAllExplorers,
  );
  router.get(
    '/:id',
    requireAuthentication, 
    validate(getExplorerById.validationScheme),
    checkExplorerId, 
    getExplorerById,
  );
  router.put(
    '/:id',
    requireAuthentication,
    validate(updateExplorer.validationScheme), 
    checkExplorerId,
    updateExplorer,
  );
  router.delete(
    '/:id',
    requireAuthentication, 
    validate(deleteExplorer.validationScheme),
    checkExplorerId,
    deleteExplorer,
  );

  parent.use(router.routes()).use(router.allowedMethods());
};
