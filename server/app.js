import cors from 'cors'
import express from 'express'
import { createRateLimiter } from './middleware/rateLimit.js'
import { createOptionalAuth, createRequireAuth } from './middleware/verifyFirebaseToken.js'
import { createAgentRouter } from './routes/agent.js'
import { createReelsRouter } from './routes/reels.js'
import { createRoomsRouter } from './routes/rooms.js'

export function createApp({
  clientOrigin = 'http://localhost:5173',
  voterSalt,
  rateLimit = { limit: 100, windowMs: 60_000 },
  verifyIdToken = null,
} = {}) {
  const app = express()

  // Render and other hosts sit behind one proxy hop.
  app.set('trust proxy', 1)
  app.use(cors({ origin: clientOrigin }))
  app.use(express.json({ limit: '10kb' }))

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' })
  })

  app.use(createReelsRouter({ voterSalt, optionalAuth: createOptionalAuth(verifyIdToken) }))
  app.use(createRoomsRouter({ requireAuth: createRequireAuth(verifyIdToken) }))
  app.use(createAgentRouter({ rateLimiter: createRateLimiter(rateLimit) }))

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' })
  })

  // Express 5 sends rejected promises here. Always answer in JSON.
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Malformed JSON body' })
    }
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  })

  return app
}
