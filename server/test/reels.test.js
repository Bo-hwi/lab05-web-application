import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, test } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { createApp } from '../app.js'
import { AppealSignature } from '../models/AppealSignature.js'
import { EvidenceReel } from '../models/EvidenceReel.js'

let mongo
let app

function sampleReel(overrides = {}) {
  return {
    title: 'Sample reel',
    videoUrl: 'https://example.com/video.mp4',
    player: 'Himass',
    stage: 'qualifier',
    fps: 60,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    capturedAt: new Date('2026-08-19T10:00:00Z'),
    ...overrides,
  }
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

describe('GET /api/v2/reels', () => {
  test('returns reels newest first', async () => {
    await EvidenceReel.create(sampleReel({ title: 'Older' }))
    await new Promise((resolve) => setTimeout(resolve, 5))
    await EvidenceReel.create(sampleReel({ title: 'Newer' }))

    const res = await request(app).get('/api/v2/reels').expect(200)

    assert.deepEqual(res.body.map((reel) => reel.title), ['Newer', 'Older'])
    assert.equal(res.body[0].endorsements, 0)
    assert.equal(typeof res.body[0]._id, 'string')
  })

  test('filters by player and stage', async () => {
    await EvidenceReel.create([
      sampleReel({ title: 'H qualifier', player: 'Himass', stage: 'qualifier' }),
      sampleReel({ title: 'H final', player: 'Himass', stage: 'final' }),
      sampleReel({ title: 'T final', player: 'TanVuu', stage: 'final' }),
    ])

    const byPlayer = await request(app).get('/api/v2/reels?player=Himass').expect(200)
    assert.deepEqual(byPlayer.body.map((r) => r.title).sort(), ['H final', 'H qualifier'])

    const byBoth = await request(app).get('/api/v2/reels?player=TanVuu&stage=final').expect(200)
    assert.deepEqual(byBoth.body.map((r) => r.title), ['T final'])
  })

  test('rejects an unknown player or stage with 400', async () => {
    const badPlayer = await request(app).get('/api/v2/reels?player=Someone').expect(400)
    assert.equal(badPlayer.body.error, 'Invalid filter')

    await request(app).get('/api/v2/reels?stage=semifinal').expect(400)
    await request(app).get('/api/v2/reels?player=Himass&player=TanVuu').expect(400)
  })
})

describe('app shell', () => {
  test('health check answers ok', async () => {
    const res = await request(app).get('/api/health').expect(200)
    assert.deepEqual(res.body, { status: 'ok' })
  })

  test('unknown routes answer JSON 404', async () => {
    const res = await request(app).get('/api/v2/nothing').expect(404)
    assert.deepEqual(res.body, { error: 'Not found' })
  })
})

describe('models', () => {
  test('endorsements cannot go below zero', async () => {
    await assert.rejects(EvidenceReel.create(sampleReel({ endorsements: -1 })), /endorsements/)
  })

  test('the signature index is unique per reel and voter', async () => {
    const indexes = await AppealSignature.collection.indexes()
    const compound = indexes.find((index) => index.key.reelId === 1 && index.key.voterHash === 1)
    assert.ok(compound, 'compound index exists')
    assert.equal(compound.unique, true)
  })
})
