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
 *      "token": "your-access-token"
 *    }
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
 */
const getAllExplorers = async (ctx: KoaContext<GetAllExplorersResponse>) => {
  const explorers = await explorerService.getAll();
  ctx.body = { items: explorers };
};
getAllExplorers.validationScheme = null;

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
 * @apiSuccess {String} token Authentication token.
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
 * @api {get} /explorers/:id Get explorer by ID
 * @apiName GetExplorerById
 * @apiGroup Explorer
 * @apiPermission AuthenticatedPermission
 * 
 * @apiUse AuthHeader
 * @apiParam {Number|String} id Explorer's ID or 'me'.
 * 
 * @apiSuccess {Object} user Explorer's data.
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
 * @api {put} /explorers/:id Update explorer by ID
 * @apiName UpdateExplorer
 * @apiGroup Explorer
 * @apiPermission authenticated
 * 
 * @apiParam {Number} id Explorer's ID.
 * @apiParam {String} [name] Explorer's name.
 * @apiParam {Number} [height] Explorer's height.
 * @apiParam {Number} [weight] Explorer's weight.
 * @apiParam {String} [email] Explorer's email.
 * @apiParam {Number} [systemId] Explorer's system ID.
 * 
 * @apiSuccess {Object} user Updated explorer's data.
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
 * @apiParam {Number} id Explorer's ID.
 * 
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 204 No Content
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
