import 'dotenv/config'
import { createApp } from './app.js'
import { createFirebaseTokenVerifier } from './lib/firebaseAdmin.js'
import { createPusherFromEnv } from './lib/pusher.js'
import { connectDatabase } from './db.js'
import { AppealSignature } from './models/AppealSignature.js'
import { EvidenceReel } from './models/EvidenceReel.js'
import { startMessageStream } from './realtime/messageStream.js'

const port = Number(process.env.PORT) || 3000

await connectDatabase(process.env.MONGODB_URI)
// Build indexes before accepting traffic, so the unique signature index
// exists when the first endorsement arrives (audit risk R2).
await Promise.all([EvidenceReel.init(), AppealSignature.init()])

const app = createApp({
  clientOrigin: process.env.CLIENT_ORIGIN,
  voterSalt: process.env.VOTER_SALT,
  verifyIdToken: createFirebaseTokenVerifier(),
})

const pusher = createPusherFromEnv()
const broadcaster = pusher ? startMessageStream({ pusher }) : null

const server = app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})

// Render sends SIGTERM on deploy: close the stream and the server cleanly.
async function shutdown() {
  server.close()
  await broadcaster?.stop()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
