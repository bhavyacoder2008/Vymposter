import { health, ready } from '../controllers/health.controller.js';

export function registerHealthRoutes(router) {
  router.get('/health', health);
  router.get('/ready', ready);
}
