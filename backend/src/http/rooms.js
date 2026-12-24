import { parse } from 'cookie'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { changeRounds, createRoom, getRoom, joinRoom, leaveRoom, startRoom } from '../application/rooms.js'
import { openSession, requireSession, sessionLifetime } from '../application/sessions.js'
import { transaction } from '../db/transaction.js'
import { ApiError } from '../middleware/errors.js'
import { validateBody } from '../middleware/validate.js'

const displayName = z.string().trim().normalize().min(1)
  .refine(name => name.isWellFormed() && !/\p{Cc}/u.test(name))
  .refine(name => Array.from(name).length <= 24)
const rounds = z.union([z.literal(3), z.literal(5), z.literal(7)])
const createBody = z.strictObject({ displayName, rounds: rounds.default(5) })
const joinBody = z.strictObject({ displayName })
const settingsBody = z.strictObject({ rounds })

const cookieName = 'vymposter_session'

function setGuestCookie(res, token) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: sessionLifetime,
    path: '/',
  })
}

export function roomRoutes(pool) {
  const router = Router()
  const admissionLimit = rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts. Try again in a minute.' },
  })

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    const origin = req.get('origin')
    const expected = process.env.APP_ORIGIN || req.protocol + '://' + req.host
    if (!['GET', 'HEAD'].includes(req.method) &&
        ((origin && origin !== expected) || req.get('sec-fetch-site') === 'cross-site')) {
      throw new ApiError(403, 'INVALID_ORIGIN', 'Use the same origin as the game.')
    }
    req.guestToken = parse(req.headers.cookie ?? '')[cookieName]
    next()
  })

  router.param('code', (req, res, next, code) => {
    if (!/^[a-zA-Z0-9]{6}$/.test(code)) {
      throw new ApiError(400, 'INVALID_CODE', 'Enter a six-character room code.')
    }
    req.params.code = code.toUpperCase()
    next()
  })

  router.post('/sessions', admissionLimit, async (req, res) => {
    const guest = await transaction(pool, db => openSession(db, req.guestToken))
    setGuestCookie(res, guest.token)
    res.status(guest.created ? 201 : 200).json({ roomCode: guest.roomCode })
  })

  // Only publish a response or renew a cookie after the transaction commits.
  function guestRoute(action) {
    return async (req, res) => {
      const renew = !['GET', 'HEAD'].includes(req.method)
      const result = await transaction(pool, async db => {
        const id = await requireSession(db, req.guestToken, renew)
        return action(db, id, req.params.code, req.body)
      })
      if (renew) setGuestCookie(res, req.guestToken)
      if (result === undefined) return res.status(204).end()
      res.json(result)
    }
  }

  router.post('/rooms', admissionLimit, validateBody(createBody), async (req, res) => {
    const result = await transaction(pool, async db => {
      const id = await requireSession(db, req.guestToken, true)
      return createRoom(db, id, req.body)
    })
    setGuestCookie(res, req.guestToken)
    res.status(result.created ? 201 : 200).json(result.room)
  })
  router.get('/rooms/:code', guestRoute(getRoom))
  router.post('/rooms/:code/join', admissionLimit, validateBody(joinBody),
    guestRoute((db, id, code, body) => joinRoom(db, id, code, body.displayName)))
  router.patch('/rooms/:code', validateBody(settingsBody),
    guestRoute((db, id, code, body) => changeRounds(db, id, code, body.rounds)))
  router.post('/rooms/:code/start', guestRoute(startRoom))
  router.post('/rooms/:code/leave', guestRoute(leaveRoom))
  return router
}
