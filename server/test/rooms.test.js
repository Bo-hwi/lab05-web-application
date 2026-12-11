import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, beforeEach, describe, test } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { createApp } from '../app.js'
import { AppealSignature } from '../models/AppealSignature.js'
import { EvidenceReel } from '../models/EvidenceReel.js'
import { Message } from '../models/Message.js'

// Injected verifier: no Firebase project is needed in tests.
async function fakeVerifyIdToken(token) {
  if (token === 'member-token') return { uid: 'user-1', name: 'Ken' }
  if (token === 'moderator-token') return { uid: 'mod-1', name: 'Moderator', role: 'moderator' }
  throw new Error('invalid token')
}

let mongo
let app

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await Promise.all([EvidenceReel.init(), AppealSignature.init(), Message.init()])
  app = createApp({ voterSalt: 'test-salt', verifyIdToken: fakeVerifyIdToken })
})

after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

beforeEach(async () => {
  await Promise.all([Message.deleteMany({}), EvidenceReel.deleteMany({}), AppealSignature.deleteMany({})])
})

const post = (roomId, body, token) => {
  const req = request(app).post(`/api/v2/rooms/${roomId}/messages`).send(body)
  return token ? req.set('Authorization', `Bearer ${token}`) : req
}

describe('verifyFirebaseToken guard (slide 32)', () => {
  test('no Authorization header → 401 Missing token, nothing stored', async () => {
    const res = await post('appeal-hub', { text: 'hello' }).expect(401)
    assert.deepEqual(res.body, { error: 'Missing token' })
    assert.equal(await Message.countDocuments(), 0)
  })

  test('invalid token → 401 Unauthorized', async () => {
    const res = await post('appeal-hub', { text: 'hello' }, 'forged-token').expect(401)
    assert.deepEqual(res.body, { error: 'Unauthorized' })
  })

  test('without a configured verifier → 503', async () => {
    const unconfigured = createApp({ voterSalt: 'test-salt' })
    await request(unconfigured)
      .post('/api/v2/rooms/appeal-hub/messages')
      .set('Authorization', 'Bearer member-token')
      .send({ text: 'hello' })
      .expect(503)
  })
})

describe('room message API', () => {
  test('lists the two rooms', async () => {
    const res = await request(app).get('/api/v2/rooms').expect(200)
    assert.deepEqual(res.body.map((room) => room.id), ['appeal-hub', 'hen-ho-nhung-khong-yeu'])
  })

  test('valid message → 201 with sender taken from the token', async () => {
    const res = await post('appeal-hub', { text: '  Clip 3 needs a second look  ' }, 'member-token').expect(201)

    assert.equal(res.body.text, 'Clip 3 needs a second look')
    assert.equal(res.body.senderName, 'Ken')
    assert.equal(res.body.role, 'member')
    assert.equal(res.body.roomId, 'appeal-hub')
    assert.equal(typeof res.body._id, 'string')
    assert.equal(res.body.senderUid, undefined)

    const stored = await Message.findById(res.body._id).lean()
    assert.equal(stored.senderUid, 'user-1')
  })

  test('the moderator role comes from the token claim', async () => {
    const res = await post('hen-ho-nhung-khong-yeu', { text: 'Pinned rules' }, 'moderator-token').expect(201)
    assert.equal(res.body.role, 'moderator')
  })

  test('a body cannot set senderName or role', async () => {
    await post('appeal-hub', { text: 'hi', senderName: 'KRAFTON Official', role: 'moderator' }, 'member-token').expect(400)
    assert.equal(await Message.countDocuments(), 0)
  })

  test('unknown room → 404; empty or over-long text → 400', async () => {
    await post('lobby', { text: 'hi' }, 'member-token').expect(404)
    await post('appeal-hub', { text: '   ' }, 'member-token').expect(400)
    await post('appeal-hub', { text: 'x'.repeat(501) }, 'member-token').expect(400)
    await request(app).get('/api/v2/rooms/lobby/messages').expect(404)
  })

  test('GET returns the 50 newest messages of that room, oldest first', async () => {
    const base = Date.parse('2026-12-11T00:00:00Z')
    // Raw driver insert so the explicit createdAt values are kept as written.
    await Message.collection.insertMany(
      Array.from({ length: 55 }, (_, i) => ({
        roomId: 'appeal-hub',
        senderUid: 'u',
        senderName: 'U',
        role: 'member',
        text: `m${i}`,
        createdAt: new Date(base + i * 1000),
        updatedAt: new Date(base + i * 1000),
      })),
    )
    await Message.create({ roomId: 'hen-ho-nhung-khong-yeu', senderUid: 'u', senderName: 'U', text: 'other room' })

    const res = await request(app).get('/api/v2/rooms/appeal-hub/messages').expect(200)

    assert.equal(res.body.length, 50)
    assert.equal(res.body[0].text, 'm5')
    assert.equal(res.body.at(-1).text, 'm54')
  })
})

describe('endorse with a Firebase user (decision C10)', () => {
  test('a signed-in user is one voter, whatever X-Voter-Id they send', async () => {
    const reel = await EvidenceReel.create({
      title: 'Sample',
      videoUrl: 'https://example.com/v.mp4',
      player: 'Himass',
      stage: 'final',
      fps: 60,
      verticalRecoilDeg: 14,
      syncOffsetMs: 0,
      capturedAt: new Date('2026-09-01T00:00:00Z'),
    })
    const url = `/api/v2/reels/${reel._id}/endorse`

    await request(app).patch(url).set('Authorization', 'Bearer member-token').set('X-Voter-Id', randomUUID()).expect(200)
    await request(app).patch(url).set('Authorization', 'Bearer member-token').set('X-Voter-Id', randomUUID()).expect(409)
    await request(app).patch(url).set('Authorization', 'Bearer member-token').expect(409)
  })

  test('a present but invalid token is rejected instead of falling back to anonymous', async () => {
    await request(app)
      .patch(`/api/v2/reels/${new mongoose.Types.ObjectId()}/endorse`)
      .set('Authorization', 'Bearer forged-token')
      .set('X-Voter-Id', randomUUID())
      .expect(401)
  })
})
