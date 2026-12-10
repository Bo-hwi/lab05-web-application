import { Router } from 'express'
import { EvidenceReel, PLAYERS, STAGES } from '../models/EvidenceReel.js'

export const reelsRouter = Router()

function readEnumFilter(value, allowed) {
  if (value === undefined) return { ok: true, value: undefined }
  if (typeof value !== 'string' || !allowed.includes(value)) return { ok: false }
  return { ok: true, value }
}

// Express 5 forwards rejected promises to the error handler: no try/catch needed.
reelsRouter.get('/api/v2/reels', async (req, res) => {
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
