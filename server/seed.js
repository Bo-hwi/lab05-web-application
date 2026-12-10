import 'dotenv/config'
import { sampleReels } from './data/sampleReels.js'
import { connectDatabase, disconnectDatabase } from './db.js'
import { AppealSignature } from './models/AppealSignature.js'
import { EvidenceReel } from './models/EvidenceReel.js'

async function seed() {
  await connectDatabase(process.env.MONGODB_URI)
  await Promise.all([EvidenceReel.init(), AppealSignature.init()])
  await AppealSignature.deleteMany({})
  await EvidenceReel.deleteMany({})
  const created = await EvidenceReel.insertMany(sampleReels)
  console.log(`Seeded ${created.length} sample reels.`)
  await disconnectDatabase()
}

seed().catch(async (err) => {
  console.error(err)
  await disconnectDatabase()
  process.exitCode = 1
})
