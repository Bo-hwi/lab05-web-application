import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, beforeEach, describe, test } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { createApp } from '../app.js'
import { AppealSignature } from '../models/AppealSignature.js'
import { EvidenceReel } from '../models/EvidenceReel.js'

let mongo
let app

async function createReel() {
  return EvidenceReel.create({
    title: 'Sample reel',
    videoUrl: 'https://example.com/video.mp4',
    player: 'TanVuu',
    stage: 'final',
    fps: 60,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    capturedAt: new Date('2026-08-19T10:00:00Z'),
  })
}

function endorse(reelId, voterId) {
  const req = request(app).patch(`/api/v2/reels/${reelId}/endorse`)
  return voterId === undefined ? req : req.set('X-Voter-Id', voterId)
}

async function endorsementsOf(reelId) {
  const reel = await EvidenceReel.findById(reelId).lean()
  return reel.endorsements
}

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await Promise.all([EvidenceReel.init(), AppealSignature.init()])
  app = createApp({ voterSalt: 'test-salt' })
})

after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

beforeEach(async () => {
  await EvidenceReel.deleteMany({})
  await AppealSignature.deleteMany({})
})

describe('PATCH /api/v2/reels/:id/endorse', () => {
  test('first endorsement returns 200 and increments by exactly 1', async () => {
    const reel = await createReel()

    const res = await endorse(reel._id, randomUUID()).expect(200)

    assert.equal(res.body.signed, true)
    assert.equal(res.body.reel.endorsements, 1)
    assert.equal(await endorsementsOf(reel._id), 1)
  })

  test('same voter again returns 409 and the counter does not change', async () => {
    const reel = await createReel()
    const voter = randomUUID()

    await endorse(reel._id, voter).expect(200)
    const repeat = await endorse(reel._id, voter).expect(409)

    assert.deepEqual(repeat.body, { error: 'Already endorsed' })
    assert.equal(await endorsementsOf(reel._id), 1)
  })

  test('one voter may endorse two different reels', async () => {
    const [first, second] = await Promise.all([createReel(), createReel()])
    const voter = randomUUID()

    await endorse(first._id, voter).expect(200)
    await endorse(second._id, voter).expect(200)
  })

  test('malformed reel id returns 400', async () => {
    await endorse('not-an-id', randomUUID()).expect(400)
  })

  test('missing or non-UUID X-Voter-Id returns 400', async () => {
    const reel = await createReel()

    await endorse(reel._id).expect(400)
    await endorse(reel._id, 'voter-1').expect(400)
    assert.equal(await endorsementsOf(reel._id), 0)
  })

  test('unknown reel returns 404 and stores no signature', async () => {
    await endorse(new mongoose.Types.ObjectId(), randomUUID()).expect(404)
    assert.equal(await AppealSignature.countDocuments(), 0)
  })

  test('stores only a salted 64-hex hash, never the raw voter id', async () => {
    const reel = await createReel()
    const voter = randomUUID()

    await endorse(reel._id, voter).expect(200)

    const signature = await AppealSignature.findOne().lean()
    assert.match(signature.voterHash, /^[a-f0-9]{64}$/)
    assert.notEqual(signature.voterHash, voter)
  })
})

describe('concurrency (slide 12 stress test)', () => {
  test('20 parallel requests from 20 voters → endorsements === 20', async () => {
    const reel = await createReel()

    const responses = await Promise.all(
      Array.from({ length: 20 }, () => endorse(reel._id, randomUUID())),
    )

    assert.deepEqual(responses.map((r) => r.status), Array(20).fill(200))
    assert.equal(await endorsementsOf(reel._id), 20)
  })

  test('10 parallel requests from one voter → exactly one 200, nine 409, endorsements === 1', async () => {
    const reel = await createReel()
    const voter = randomUUID()

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => endorse(reel._id, voter)),
    )
    const statuses = responses.map((r) => r.status)

    assert.equal(statuses.filter((s) => s === 200).length, 1)
    assert.equal(statuses.filter((s) => s === 409).length, 9)
    assert.equal(await endorsementsOf(reel._id), 1)
    assert.equal(await AppealSignature.countDocuments({ reelId: reel._id }), 1)
  })
})
