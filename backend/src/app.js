import express from 'express';
import helmet from 'helmet';
import { createAdmissionLimit } from './middlewares/admissionLimit.js';
import { handleError, notFound } from './middlewares/errors.js';
import { guestRequest } from './middlewares/guestRequest.js';
import { registerHealthRoutes } from './routes/health.routes.js';
import { registerRoomRoutes } from './routes/room.routes.js';
import { registerSessionRoutes } from './routes/session.routes.js';

export function createApp(pool) {
  const app = express();
  app.locals.pool = pool;
  app.use(helmet());
  app.use(express.json({ limit: '16kb' }));

  const api = express.Router();
  api.use((req, res, next) => {
    if (app.locals.initializing && req.path !== '/health') {
      return res.status(503).json({ code: 'DB_UNAVAILABLE', message: 'Rooms are starting up.' });
    }
    next();
  });
  registerHealthRoutes(api);

  // Keep OPTIONS on this router so origin checks run before Express replies.
  api.use(guestRequest);
  const admissionLimit = createAdmissionLimit();
  registerSessionRoutes(api, admissionLimit);
  registerRoomRoutes(api, admissionLimit);

  app.use('/api/v1', api);
  app.use(notFound);
  app.use(handleError);
  return app;
}
