import express from 'express'
import helmet from 'helmet'
import { roomRoutes } from './http/rooms.js'
import { handleError, notFound } from './middleware/errors.js'

export function createApp(pool) {
  const app = express()
  app.use(helmet())
  app.use(express.json({ limit: '16kb' })) //converts incoming JSON payload into js object and attaches it to req.body

  const api = express.Router()
  api.get('/health', (req, res) => {
    res.json({ status: 'ok' })
  })

  api.get('/ready', async (req, res) => {
    res.set('Cache-Control', 'no-store')
    try {
      await pool.query('SELECT 1')
      res.json({ status: 'ready' })
    } catch (error) {
      console.error('PostgreSQL readiness check failed', error.code ?? error.name)
      res.status(503).json({ code: 'DB_UNAVAILABLE', message: 'Database unavailable.' })
    }
  })

  api.use(roomRoutes(pool))
  app.use('/api/v1', api)
  app.use(notFound)
  app.use(handleError)
  return app
}
