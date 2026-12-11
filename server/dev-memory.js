// Local demo mode with no external database: starts an in-memory MongoDB,
// seeds the sample reels and serves the API. Data is lost when the process stops.
// Use when Atlas is unreachable (for example a network that blocks it).
import 'dotenv/config'
import { randomBytes } from 'node:crypto'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from './app.js'
import { createFirebaseTokenVerifier } from './lib/firebaseAdmin.js'
import { sampleReels } from './data/sampleReels.js'
import { connectDatabase, disconnectDatabase } from './db.js'
import { AppealSignature } from './models/AppealSignature.js'
import { EvidenceReel } from './models/EvidenceReel.js'

const port = Number(process.env.PORT) || 3000
const voterSalt = process.env.VOTER_SALT || randomBytes(32).toString('hex')

const mongo = await MongoMemoryServer.create()
await connectDatabase(mongo.getUri())
await Promise.all([EvidenceReel.init(), AppealSignature.init()])
await EvidenceReel.insertMany(sampleReels)

const app = createApp({
  clientOrigin: process.env.CLIENT_ORIGIN,
  voterSalt,
  verifyIdToken: createFirebaseTokenVerifier(),
})
const server = app.listen(port, () => {
  console.log(`In-memory demo API with ${sampleReels.length} sample reels on http://localhost:${port}`)
})

async function shutdown() {
  server.close()
  await disconnectDatabase()
  await mongo.stop()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
