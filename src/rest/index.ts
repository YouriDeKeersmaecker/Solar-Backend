import Router from '@koa/router';
import installExplorerRouter from './explorer';
import installHealthRouter from './health';
import installSystemRouter from './system'; 
import installStarRouter from './star';
import installResourceRouter from './resource';
import installPlanetRouter from './planet';
import installSessionRouter from './session';
import type { BudgetAppContext, BudgetAppState, KoaApplication } from '../types/koa';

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
