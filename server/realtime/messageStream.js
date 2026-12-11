import { CHAT_EVENT, channelFor, ROOM_IDS } from '../data/rooms.js'
import { toPublicMessage } from '../lib/messages.js'
import { Message } from '../models/Message.js'

// Decision C3: watch the messages collection, scoped to inserts in known rooms,
// and recover from stream errors by resuming after the last seen change.
export function startMessageStream({
  pusher,
  model = Message,
  roomIds = ROOM_IDS,
  initialDelayMs = 1_000,
  maxDelayMs = 30_000,
  logger = console,
}) {
  const pipeline = [{ $match: { operationType: 'insert', 'fullDocument.roomId': { $in: roomIds } } }]
  let stream = null
  let resumeToken = null
  let delayMs = initialDelayMs
  let retryTimer = null
  let stopped = false
  const stats = { opens: 0, errors: 0, broadcasts: 0 }

  function open() {
    if (stopped) return
    stats.opens += 1
    stream = model.watch(pipeline, resumeToken ? { resumeAfter: resumeToken } : {})

    stream.on('change', async (change) => {
      resumeToken = change._id
      delayMs = initialDelayMs
      const payload = toPublicMessage(change.fullDocument)
      try {
        await pusher.trigger(channelFor(payload.roomId), CHAT_EVENT, payload)
        stats.broadcasts += 1
      } catch (err) {
        // A Pusher outage must not kill the stream; the message is already stored.
        logger.error('Pusher trigger failed:', err.message)
      }
    })

    stream.on('error', (err) => {
      stats.errors += 1
      logger.error(`Change stream error, reopening in ${delayMs} ms:`, err.message)
      const failed = stream
      stream = null
      failed.close().catch(() => {})
      retryTimer = setTimeout(open, delayMs)
      delayMs = Math.min(delayMs * 2, maxDelayMs)
    })
  }

  open()

  return {
    stats,
    get stream() {
      return stream
    },
    get resumeToken() {
      return resumeToken
    },
    async stop() {
      stopped = true
      clearTimeout(retryTimer)
      if (stream) await stream.close()
      stream = null
    },
  }
}
