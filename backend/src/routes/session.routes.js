import { openSession } from '../controllers/session.controller.js';

export function registerSessionRoutes(router, admissionLimit) {
  router.post('/sessions', admissionLimit, openSession);
}
