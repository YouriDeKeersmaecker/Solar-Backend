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
 * @apiDefine Base
 * @apiParam {Number} id Unique identifier for the resource.
 */

/**
 * @apiDefine IdParam
 * @apiParam {Number} id The ID of the item to fetch/update/delete.
 */

/**
 * @apiDefine UnauthorizedError
 * @apiError (Error 401) {String} message You need to be authenticated to access this resource.
 * @apiErrorExample {json} Error-Response:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "message": "You need to be authenticated to access this resource"
 *     }
 */

/**
 * @apiDefine ForbiddenError
 * @apiError (Error 403) {String} message You don't have access to this resource.
 * @apiErrorExample {json} Error-Response:
 *     HTTP/1.1 403 Forbidden
 *     {
 *       "message": "You don't have access to this resource"
 *     }
 */

/**
 * @apiDefine NotFoundError
 * @apiError (Error 404) {String} message The requested resource could not be found.
 * @apiErrorExample {json} Error-Response:
 *     HTTP/1.1 404 Not Found
 *     {
 *       "message": "The requested resource could not be found"
 *     }
 */

/**
 * @apiDefine BadRequestError
 * @apiError (Error 400) {String} message You provided invalid data.
 * @apiErrorExample {json} Error-Response:
 *     HTTP/1.1 400 Bad Request
 *     {
 *       "message": "You provided invalid data"
 *     }
 */

/**
 * @apiDefine BearerAuth
 * @apiHeader {String} Authorization=Bearer {token} Authentication token.
 */

/**
 * @apiDefine SecurityError
 * @apiError (Error 401) {String} message Unauthorized access due to missing or invalid token.
 * @apiErrorExample {json} Error-Response:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "message": "Unauthorized access due to missing or invalid token"
 *     }
 */

/**
 * @api {get} /items/:id Get Item by ID
 * @apiName GetItem
 * @apiGroup Item
 * @apiUse BearerAuth
 * @apiUse IdParam
 * @apiSuccess {Object} item Item details.
 * @apiError (Error 401) {String} message Unauthorized access due to missing or invalid token.
 * @apiError (Error 404) {String} message The requested resource could not be found.
 * @apiUse UnauthorizedError
 * @apiUse NotFoundError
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
