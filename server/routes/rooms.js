import { Router } from 'express'
import { z } from 'zod'
import { ROOM_IDS, ROOMS } from '../data/rooms.js'
import { toPublicMessage } from '../lib/messages.js'
import { Message } from '../models/Message.js'

const PAGE_SIZE = 50

// Strict: a client cannot send senderName, senderUid or role (decision C7).
const newMessageSchema = z.strictObject({
  text: z.string().trim().min(1, 'Message cannot be empty').max(500),
})

function knownRoom(req, res) {
  if (ROOM_IDS.includes(req.params.roomId)) return true
  res.status(404).json({ error: 'Room not found' })
  return false
}

export function createRoomsRouter({ requireAuth }) {
  const router = Router()

  router.get('/api/v2/rooms', (req, res) => {
    res.json(ROOMS)
  })

  router.get('/api/v2/rooms/:roomId/messages', async (req, res) => {
    if (!knownRoom(req, res)) return
    const newest = await Message.find({ roomId: req.params.roomId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(PAGE_SIZE)
      .lean()
    res.json(newest.reverse().map(toPublicMessage))
  })

  // Guard first, so unauthenticated callers learn nothing about rooms.
  router.post('/api/v2/rooms/:roomId/messages', requireAuth, async (req, res) => {
    if (!knownRoom(req, res)) return

    const parsed = newMessageSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid message',
        issues: parsed.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
      })
    }

    const message = await Message.create({
      roomId: req.params.roomId,
      senderUid: req.user.uid,
      senderName: req.user.name,
      role: req.user.role,
      text: parsed.data.text,
    })
    res.status(201).json(toPublicMessage(message))
  })

  return router
}
