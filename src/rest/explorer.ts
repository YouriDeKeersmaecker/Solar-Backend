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

const checkExplorerId = (ctx: KoaContext<unknown, GetExplorerRequest>, next: Next) => {
  const { explorerId, roles } = ctx.state.session;
  const { explorerId : id } = ctx.params;

  // You can only get our own data unless you're an admin
  if (id !== 'me' && id !== explorerId && !roles.includes(Role.ADMIN)) {
    return ctx.throw(
      403,
      'You are not allowed to view this explorer\'s information',
      { code: 'FORBIDDEN' },
    );
  }
  return next();
};

const getAllExplorers = async (ctx: KoaContext<GetAllExplorersResponse>) => {
  const explorers = await explorerService.getAll();
  ctx.body = { items: explorers };
};
getAllExplorers.validationScheme = null;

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

const getExplorerById = async (ctx: KoaContext<GetExplorerByIdResponse, GetExplorerRequest>) => {
  const user = await explorerService.getById(
    ctx.params.explorerId === 'me' ? ctx.state.session.explorerId : ctx.params.explorerId,
  );
  ctx.status = 200;
  ctx.body = user;
};
getExplorerById.validationScheme = {
  params: {
    explorerId: Joi.alternatives().try(
      Joi.number().integer().positive(),
      Joi.string().valid('me'),
    ),
  },
};

const updateExplorer = async (ctx: KoaContext<UpdateExplorerResponse, IdParams, UpdateExplorerRequest>) => {
  const explorer = await explorerService.updateById(Number(ctx.params.explorerId), ctx.request.body);
  ctx.status = 200;
  ctx.body = explorer;
};
updateExplorer.validationScheme = {
  params: { explorerId: Joi.number().integer().positive() },
  body: {
    name: Joi.string(),
    height: Joi.number().integer().positive(),
    weight: Joi.number().integer().positive(),
    email: Joi.string(),
    systemId: Joi.number().integer().positive(),
  },
};

const deleteExplorer = async (ctx: KoaContext<void, IdParams>) => {
  await explorerService.deleteById(Number(ctx.params.explorerId));
  ctx.status = 204;
};
deleteExplorer.validationScheme = {
  params: {
    explorerId: Joi.number().integer().positive(),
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
    '/:explorerId',
    requireAuthentication, 
    validate(getExplorerById.validationScheme),
    checkExplorerId, 
    getExplorerById,
  );
  router.put(
    '/:explorerId',
    requireAuthentication, 
    validate(updateExplorer.validationScheme),
    checkExplorerId,
    updateExplorer,
  );
  router.delete(
    '/:explorerId',
    requireAuthentication, 
    validate(deleteExplorer.validationScheme),
    checkExplorerId,
    deleteExplorer,
  );

  parent.use(router.routes()).use(router.allowedMethods());
};
