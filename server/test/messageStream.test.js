import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, test } from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { EvidenceReel } from '../models/EvidenceReel.js'
import { Message } from '../models/Message.js'
import { startMessageStream } from '../realtime/messageStream.js'

// Change Streams need a replica set, so these tests use MongoMemoryReplSet.
let replSet
let broadcaster

function fakePusher() {
  const calls = []
  return { calls, trigger: async (...args) => calls.push(args) }
}

const quietLogger = { error() {} }

async function waitFor(check, timeoutMs = 5_000) {
  const start = Date.now()
  while (!check()) {
    if (Date.now() - start > timeoutMs) throw new Error('Timed out waiting for condition')
    await sleep(25)
  }
}

// The driver opens the cursor asynchronously; give it time before inserting.
const streamWarmup = () => sleep(500)

function newMessage(roomId = 'appeal-hub', text = 'hello') {
  return Message.create({ roomId, senderUid: 'u1', senderName: 'Ken', role: 'member', text })
}

before(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } })
  await mongoose.connect(replSet.getUri())
  await Message.createCollection()
  await EvidenceReel.createCollection()
})

after(async () => {
  await mongoose.disconnect()
  await replSet.stop()
})

beforeEach(async () => {
  await broadcaster?.stop()
  broadcaster = null
  await Message.deleteMany({})
})

describe('scoped Change Stream broadcaster', () => {
  test('an insert in a known room triggers room-<id> / chat-message exactly once', async () => {
    const pusher = fakePusher()
    broadcaster = startMessageStream({ pusher, logger: quietLogger })
    await streamWarmup()

    const message = await newMessage('hen-ho-nhung-khong-yeu', 'Round 2 plan')
    await waitFor(() => pusher.calls.length === 1)
    await sleep(200)

    assert.equal(pusher.calls.length, 1)
    const [channel, event, payload] = pusher.calls[0]
    assert.equal(channel, 'room-hen-ho-nhung-khong-yeu')
    assert.equal(event, 'chat-message')
    assert.deepEqual(payload, {
      _id: String(message._id),
      roomId: 'hen-ho-nhung-khong-yeu',
      text: 'Round 2 plan',
      senderName: 'Ken',
      role: 'member',
      createdAt: message.createdAt.toISOString(),
    })
    assert.equal(payload.senderUid, undefined)
  })

  test('unknown rooms, other collections and updates are not broadcast', async () => {
    const pusher = fakePusher()
    broadcaster = startMessageStream({ pusher, logger: quietLogger })
    await streamWarmup()

    // Raw insert bypasses the schema enum to simulate a stray room id.
    await Message.collection.insertOne({ roomId: 'lobby', senderUid: 'u', senderName: 'U', text: 'x' })
    await EvidenceReel.collection.insertOne({ title: 'not a message', roomId: 'appeal-hub' })
    const tracked = await newMessage('appeal-hub', 'tracked')
    await Message.updateOne({ _id: tracked._id }, { text: 'edited' })

    await waitFor(() => pusher.calls.length >= 1)
    await sleep(400)

    assert.deepEqual(
      pusher.calls.map(([channel, , payload]) => `${channel}:${payload.text}`),
      ['room-appeal-hub:tracked'],
    )
  })

  test('after a stream error it reopens with the resume token and keeps delivering', async () => {
    const pusher = fakePusher()
    broadcaster = startMessageStream({ pusher, logger: quietLogger, initialDelayMs: 20 })
    await streamWarmup()

    await newMessage('appeal-hub', 'before error')
    await waitFor(() => pusher.calls.length === 1)
    assert.ok(broadcaster.resumeToken, 'resume token recorded')

    broadcaster.stream.emit('error', new Error('simulated network drop'))
    await waitFor(() => broadcaster.stats.opens === 2)
    await streamWarmup()

    await newMessage('appeal-hub', 'after error')
    await waitFor(() => pusher.calls.length === 2)

    assert.equal(broadcaster.stats.errors, 1)
    assert.equal(pusher.calls[1][2].text, 'after error')
  })

  test('a failing Pusher call does not stop the stream', async () => {
    let attempts = 0
    const pusher = {
      calls: [],
      async trigger(...args) {
        attempts += 1
        if (attempts === 1) throw new Error('Pusher 503')
        this.calls.push(args)
      },
    }
    broadcaster = startMessageStream({ pusher, logger: quietLogger })
    await streamWarmup()

    await newMessage('appeal-hub', 'lost broadcast')
    await newMessage('appeal-hub', 'delivered')
    await waitFor(() => pusher.calls.length === 1)

    assert.equal(pusher.calls[0][2].text, 'delivered')
  })

  test('stop() closes the stream: later inserts are not broadcast', async () => {
    const pusher = fakePusher()
    broadcaster = startMessageStream({ pusher, logger: quietLogger })
    await streamWarmup()
    await broadcaster.stop()

    await newMessage('appeal-hub', 'after stop')
    await sleep(500)

    assert.equal(pusher.calls.length, 0)
  })
})
