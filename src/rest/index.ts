import Router from '@koa/router';
import installExplorerRouter from './explorer';
import installHealthRouter from './health';
import installSystemRouter from './system'; 
import installStarRouter from './star';
import installResourceRouter from './resource';
import installPlanetRouter from './planet';
import installSessionRouter from './session';
import type { BudgetAppContext, BudgetAppState, KoaApplication } from '../types/koa';
/**
 * @apiDefine GlobalAPI
 * @apiVersion 1.0.0
 * @apiHeader {String} Content-Type application/json
 * @apiError {Object} 400 Invalid request data
 * @apiError {Object} 404 Resource not found
 * @apiError {Object} 500 Internal server error
 */

/**
 * @api {use} /api REST API Router
 * @apiGroup Router
 * @apiVersion 1.0.0
 * @apiDescription Entry point for the REST API.
 *  This file initializes and combines all route handlers under the `/api` prefix.
 *
 * @apiUse GlobalAPI
 *
 * @apiExample {js} Example usage:
 * const Koa = require('koa');
 * const app = new Koa();
 * const installAPIRoutes = require('./rest/index');
 * installAPIRoutes(app);
 * app.listen(3000);
 *
 * @apiName InitializeRoutes
 * 
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * {
 *   "message": "API initialized successfully"
 * }
 *
 *
 * @apiDescription This router serves as the central hub for
 *  all API routes, delegating requests to the following modules:
 *
 * - `/api/explorer`: Explorer-related operations.
 * - `/api/health`: Application health check.
 * - `/api/system`: System-related operations.
 * - `/api/star`: Star-related operations.
 * - `/api/resource`: Resource-related operations.
 * - `/api/planet`: Planet-related operations.
 * - `/api/session`: Session management.
 */
export default (app: KoaApplication) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/api',
  });

  installExplorerRouter(router);
  installHealthRouter(router);
  installSystemRouter(router); 
  installStarRouter(router); 
  installResourceRouter(router); 
  installPlanetRouter(router); 
  installSessionRouter(router);

  app.use(router.routes())
    .use(router.allowedMethods());
};
