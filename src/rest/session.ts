// src/rest/session.ts
import Router from '@koa/router';
import Joi from 'joi';
import validate from '../core/validation';
import * as userService from '../service/explorer';
import type {
  KoaContext,
  KoaRouter,
  BudgetAppState,
  BudgetAppContext,
} from '../types/koa';
import type { LoginResponse, LoginRequest } from '../types/explorer';

/**
 * @api {post} /sessions Login a user
 * @apiName Login
 * @apiGroup Sessions
 * 
 * @apiBody {String} email The email address of the user.
 * @apiBody {String} password The password of the user.
 * 
 * @apiExample {json} Example Request Body:
 *    {
 *      "email": "user@example.com",
 *      "password": "securepassword123"
 *    }
 * 
 * @apiSuccess {String} token A JWT token for authenticated requests.
 * 
 * @apiSuccessExample {json} Success Response:
 *    HTTP/1.1 200 OK
 *    {
 *      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *    }
 * 
 * @apiError {String} Unauthorized Invalid email or password.
 * @apiErrorExample {json} Error Response:
 *    HTTP/1.1 401 Unauthorized
 *    {
 *      "message": "Invalid email or password."
 *    }
 */
const login = async (ctx: KoaContext<LoginResponse, void, LoginRequest>) => {
  const { email, password } = ctx.request.body;
  const token = await userService.login(email, password); 

  ctx.status = 200;
  ctx.body = { token };
};
login.validationScheme = {
  body: {
    email: Joi.string().email(),
    password: Joi.string(),
  },
};

export default function installSessionRouter(parent: KoaRouter) {
  const router = new Router<BudgetAppState, BudgetAppContext>({
    prefix: '/sessions',
  });

  router.post('/', validate(login.validationScheme), login);

  parent.use(router.routes()).use(router.allowedMethods());
}
