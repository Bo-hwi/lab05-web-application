import { createHash } from 'node:crypto'
import { Router } from 'express'
import { AppealSignature } from '../models/AppealSignature.js'
import { EvidenceReel, PLAYERS, STAGES } from '../models/EvidenceReel.js'

const OBJECT_ID = /^[a-f0-9]{24}$/i
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function readEnumFilter(value, allowed) {
  if (value === undefined) return { ok: true, value: undefined }
  if (typeof value !== 'string' || !allowed.includes(value)) return { ok: false }
  return { ok: true, value }
}

// Homework 1 decision C2: anonymous UUID voters. Homework 3 decision C10: a signed-in
// user votes as their Firebase uid. Only a salted hash is stored, never the raw id.
export function hashVoter(voterSalt, voterKey) {
  return createHash('sha256').update(`${voterSalt}:${voterKey}`).digest('hex')
}

const passThrough = (req, res, next) => next()

export function createReelsRouter({ voterSalt, optionalAuth = passThrough }) {
  if (!voterSalt) {
    throw new Error('VOTER_SALT is not set. Add it to server/.env.')
  }

  const router = Router()

  // Express 5 forwards rejected promises to the error handler: no try/catch needed.
  router.get('/api/v2/reels', async (req, res) => {
    const player = readEnumFilter(req.query.player, PLAYERS)
    const stage = readEnumFilter(req.query.stage, STAGES)

    if (!player.ok || !stage.ok) {
      return res.status(400).json({
        error: 'Invalid filter',
        allowed: { player: PLAYERS, stage: STAGES },
      })
    }

    const query = {}
    if (player.value) query.player = player.value
    if (stage.value) query.stage = stage.value

    const reels = await EvidenceReel.find(query).sort({ createdAt: -1 }).lean()
    res.json(reels)
  })

  // Slide 19 route running the slide 30 signature lifecycle (decision C1).
  router.patch('/api/v2/reels/:id/endorse', optionalAuth, async (req, res) => {
    const { id } = req.params
    const voterId = req.get('X-Voter-Id')

    if (!OBJECT_ID.test(id)) {
      return res.status(400).json({ error: 'Invalid reel id' })
    }
    if (!req.user && (!voterId || !UUID.test(voterId))) {
      return res.status(400).json({ error: 'X-Voter-Id header must be a UUID' })
    }

    if (!(await EvidenceReel.exists({ _id: id }))) {
      return res.status(404).json({ error: 'Reel not found' })
    }

    const voterKey = req.user ? `uid:${req.user.uid}` : `anon:${voterId.toLowerCase()}`
    const voterHash = hashVoter(voterSalt, voterKey)

    // 1. Insert attempt. The unique index { reelId, voterHash } rejects a repeat with E11000.
    let signature
    try {
      signature = await AppealSignature.create({ reelId: id, voterHash })
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({ error: 'Already endorsed' })
      }
      throw err
    }

    // 2. Atomic counter: $inc, never read-modify-write.
    const reel = await EvidenceReel.findByIdAndUpdate(
      id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true },
    ).lean()

    // 3. Compensation: the reel vanished between steps, so drop the orphan signature (C9).
    if (!reel) {
      await AppealSignature.deleteOne({ _id: signature._id })
      return res.status(404).json({ error: 'Reel not found' })
    }

    res.status(200).json({ reel, signed: true })
  })

  return router
}
