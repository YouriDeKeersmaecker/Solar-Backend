import Router from '@koa/router';
import * as healthService from '../service/health';
import type { BudgetAppContext, BudgetAppState} from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type { PingResponse, VersionResponse } from '../types/health';
import validate from '../core/validation';

/**
 * @api {get} /health/ping Ping the server
 * @apiName Ping
 * @apiGroup Health
 * 
 * @apiDescription Use this endpoint to check if the server is responsive.
 * 
 * @apiSuccess {Boolean} pong Server pongs back.
 * 
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     {
 *       "pong": true
 *     }
 * 
 * @apiError (Error 400) {String} message Bad Request. This might occur if the server is misconfigured.
 * 
 * @apiErrorExample {json} Error-Response:
 *     HTTP/1.1 400 Bad Request
 *     {
 *       "message": "Bad Request"
 *     }
 */
const ping = async (ctx: KoaContext<PingResponse>) => {
  ctx.status = 200;
  ctx.body = healthService.ping();
};
ping.validationScheme = null;

/**
 * @api {get} /health/version Get the server's version information
 * @apiName GetVersion
 * @apiGroup Health
 * 
 * @apiDescription This endpoint provides information about the application's version, environment, and name.
 * 
 * @apiSuccess {String} env The environment the server is running in (e.g., production, development).
 * @apiSuccess {String} version The version of the server.
 * @apiSuccess {String} name The name of the application.
 * 
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     {
 *       "env": "production",
 *       "version": "1.0.0",
 *       "name": "My Application"
 *     }
 * 
 * @apiError (Error 400) {String} message Bad Request. This might occur due to server misconfiguration.
 * 
 * @apiErrorExample {json} Error-Response:
 *     HTTP/1.1 400 Bad Request
 *     {
 *       "message": "Bad Request"
 *     }
 */

const getVersion = async (ctx: KoaContext<VersionResponse>) => {
  ctx.status = 200;
  ctx.body = healthService.getVersion();
};
getVersion.validationScheme = null;

export default function installHealthRouter(parent: KoaRouter) {
  const router = new Router<BudgetAppState, BudgetAppContext>({ prefix: '/health' });

  router.get('/ping', validate(ping.validationScheme), ping);
  router.get('/version', validate(getVersion.validationScheme), getVersion);

  parent
    .use(router.routes())
    .use(router.allowedMethods());
};
