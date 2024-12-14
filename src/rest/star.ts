import Router from '@koa/router';
import * as starService from '../service/star';
import type { BudgetAppContext, BudgetAppState } from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  CreateStarRequest,
  CreateStarResponse,
  GetAllStarsResponse,
  GetStarByIdResponse,
  UpdateStarRequest,
  UpdateStarResponse,
} from '../types/star';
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
 * @api {get} /stars Get all stars
 * @apiName GetAllStars
 * @apiGroup Stars
 * @apiUse AuthHeader
 * 
 * @apiSuccess {Object[]} items List of stars.
 * @apiSuccess {Number} items.id Unique ID of the star.
 * @apiSuccess {String} items.name Name of the star.
 * @apiSuccess {String} items.class Classification of the star.
 * @apiSuccess {Object} items.system System associated with the star.
 * @apiSuccess {Number} items.system.id ID of the associated system.
 * @apiSuccess {String} items.system.name Name of the associated system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "items": [
 *        {
 *          "id": 1,
 *          "name": "Alpha Centauri",
 *          "class": "G-type",
 *          "system": {
 *            "id": 1,
 *            "name": "Milky Way"
 *          }
 *        },
 *        {
 *          "id": 2,
 *          "name": "Betelgeuse",
 *          "class": "Red Supergiant",
 *          "system": {
 *            "id": 2,
 *            "name": "Andromeda"
 *          }
 *        },
 *        {
 *          "id": 3,
 *          "name": "Betelgeuse2",
 *          "class": "Red Supergiant",
 *          "system": {
 *            "id": 2,
 *            "name": "Andromeda"
 *          }
 *        }
 *      ]
 *    }
 * 
 * @apiUse UnauthorizedError
 */
const getAllStars = async (ctx: KoaContext<GetAllStarsResponse>) => {
  const stars = await starService.getAll();
  ctx.body = {
    items: stars,
  };
};
getAllStars.validationScheme = null;

/**
 * @api {get} /stars/:id Get star by ID
 * @apiName GetStarById
 * @apiGroup Stars
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Unique ID of the star.
 * 
 * @apiSuccess {Object} star Star object.
 * @apiSuccess {Number} star.id Unique ID of the star.
 * @apiSuccess {String} star.name Name of the star.
 * @apiSuccess {String} star.class Classification of the star.
 * @apiSuccess {Object} star.system System associated with the star.
 * @apiSuccess {Number} star.system.id ID of the associated system.
 * @apiSuccess {String} star.system.name Name of the associated system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "id": 1,
 *      "name": "Alpha Centauri",
 *      "class": "G-type",
 *      "system": {
 *        "id": 1,
 *        "name": "Milky Way"
 *      }
 *    }
 * 
 * @apiError StarNotFound The star was not found.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 404 Not Found
 *    {
 *      "message": "Star not found."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
const getStarById = async (ctx: KoaContext<GetStarByIdResponse, IdParams>) => {
  const star = await starService.getById(Number(ctx.params.id));
  ctx.body = star;
};
getStarById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {post} /stars Create a new star
 * @apiName CreateStar
 * @apiGroup Stars
 * @apiUse AuthHeader
 * 
 * @apiBody {String} name Name of the star.
 * @apiBody {String} class Classification of the star.
 * @apiBody {Number} systemId ID of the associated system.
 * 
 * @apiExample {json} Example Request Body:
 *    {
 *      "name": "Sirius",
 *      "class": "A-type",
 *      "systemId": 1
 *    }
 * 
 * @apiSuccess {Object} star Star object.
 * @apiSuccess {Number} star.id Unique ID of the created star.
 * @apiSuccess {String} star.name Name of the star.
 * @apiSuccess {String} star.class Classification of the star.
 * @apiSuccess {Object} star.system System associated with the star.
 * @apiSuccess {Number} star.system.id ID of the associated system.
 * @apiSuccess {String} star.system.name Name of the associated system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 201 Created
 *    {
 *      "id": 4,
 *      "name": "Sirius",
 *      "class": "A-type",
 *      "system": {
 *        "id": 1,
 *        "name": "Milky Way"
 *      }
 *    }
 * 
 * @apiError BadRequest Missing or invalid data.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 400 Bad Request
 *    {
 *      "message": "Missing required fields."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
const createStar = async (ctx: KoaContext<CreateStarResponse, void, CreateStarRequest>) => {
  const star = await starService.create(ctx.request.body);
  ctx.status = 201;
  ctx.body = star;
};
createStar.validationScheme = {
  body: {
    name: Joi.string(),
    class: Joi.string(),
    systemId: Joi.number().integer().positive(),
  },
};

/**
 * @api {put} /stars/:id Update star by ID
 * @apiName UpdateStar
 * @apiGroup Stars
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Unique ID of the star.
 * 
 * @apiBody {String} name Name of the star.
 * @apiBody {String} class Classification of the star.
 * @apiBody {Number} systemId ID of the associated system.
 * 
 * @apiSuccess {Object} star Updated star object.
 * @apiSuccess {Number} star.id Unique ID of the star.
 * @apiSuccess {String} star.name Name of the star.
 * @apiSuccess {String} star.class Classification of the star.
 * @apiSuccess {Object} star.system System associated with the star.
 * @apiSuccess {Number} star.system.id ID of the associated system.
 * @apiSuccess {String} star.system.name Name of the associated system.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "id": 1,
 *      "name": "Alpha Centauri Updated",
 *      "class": "G-type",
 *      "system": {
 *        "id": 1,
 *        "name": "Milky Way"
 *      }
 *    }
 * 
 * @apiError NotFound The star was not found.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 404 Not Found
 *    {
 *      "message": "Star not found."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
const updateStar = async (ctx: KoaContext<UpdateStarResponse, IdParams, UpdateStarRequest>) => {
  const star = await starService.updateById(Number(ctx.params.id), ctx.request.body);
  ctx.body = star;
};
updateStar.validationScheme = {
  params: { id: Joi.number().integer().positive() },
  body: {
    name: Joi.string(),
    class: Joi.string(),
    systemId: Joi.number().integer().positive(),
  },
};

/**
 * @api {delete} /stars/:id Delete star by ID
 * @apiName DeleteStar
 * @apiGroup Stars
 * @apiUse AuthHeader
 * 
 * @apiParam {Number} id Unique ID of the star.
 * 
 * @apiSuccess {String} message Confirmation of deletion.
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 204 No Content
 *    {}
 * 
 * @apiError NotFound The star was not found.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 404 Not Found
 *    {
 *      "message": "Star not found."
 *    }
 * 
 * @apiUse UnauthorizedError
 */
const deleteStar = async (ctx: KoaContext<void, IdParams>) => {
  await starService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};
deleteStar.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/stars',
  });

  router.use(requireAuthentication);

  router.get('/', validate(getAllStars.validationScheme), getAllStars);
  router.post('/', validate(createStar.validationScheme), createStar);
  router.get('/:id', validate(getStarById.validationScheme), getStarById);
  router.put('/:id', validate(updateStar.validationScheme), updateStar);
  router.delete('/:id', validate(deleteStar.validationScheme), deleteStar);

  parent.use(router.routes()).use(router.allowedMethods());
};
