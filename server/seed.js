import 'dotenv/config'
import { connectDatabase, disconnectDatabase } from './db.js'
import { AppealSignature } from './models/AppealSignature.js'
import { EvidenceReel } from './models/EvidenceReel.js'

// SAMPLE DATA ONLY. Telemetry values are invented for the UI demo and are
// not real match data. The video is the public W3C Sintel trailer.
const sampleVideo = 'https://media.w3.org/2010/05/sintel/trailer.mp4'

const sampleReels = [
  { title: 'Sample clip 1: opening rotation', player: 'Himass', stage: 'qualifier', fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0, capturedAt: '2026-08-19T10:00:00Z' },
  { title: 'Sample clip 2: handcam spray control', player: 'TanVuu', stage: 'qualifier', fps: 59.6, verticalRecoilDeg: 13.8, syncOffsetMs: 4, capturedAt: '2026-08-20T11:30:00Z' },
  { title: 'Sample clip 3: mid-game fight', player: 'Himass', stage: 'group', fps: 57.2, verticalRecoilDeg: 15.1, syncOffsetMs: 12, capturedAt: '2026-08-27T09:15:00Z' },
  { title: 'Sample clip 4: compound hold', player: 'TanVuu', stage: 'group', fps: 60, verticalRecoilDeg: 12.9, syncOffsetMs: 2, capturedAt: '2026-08-28T13:45:00Z' },
  { title: 'Sample clip 5: final circle', player: 'Himass', stage: 'final', fps: 53.8, verticalRecoilDeg: 16.4, syncOffsetMs: 38, capturedAt: '2026-09-06T12:00:00Z' },
  { title: 'Sample clip 6: closing engagement', player: 'TanVuu', stage: 'final', fps: 59.4, verticalRecoilDeg: 14.0, syncOffsetMs: 6, capturedAt: '2026-09-07T14:20:00Z' },
].map((reel) => ({ ...reel, videoUrl: sampleVideo, capturedAt: new Date(reel.capturedAt) }))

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
