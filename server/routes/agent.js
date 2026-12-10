import { Router } from 'express'
import { z } from 'zod'
import { BAN_ANNOUNCED_AT, caseEvents } from '../data/caseTimeline.js'
import { classifyFps } from '../lib/telemetry.js'
import { AppealDraft } from '../models/AppealDraft.js'
import { EvidenceReel } from '../models/EvidenceReel.js'

const OBJECT_ID = /^[a-f0-9]{24}$/i

// Strict: unknown keys are rejected, so an agent cannot smuggle extra fields.
export const appealDraftSchema = z.strictObject({
  reelId: z.string().regex(OBJECT_ID, 'reelId must be a 24-character hex ObjectId'),
  summary: z.string().trim().min(20).max(1000),
  verifiedData: z
    .strictObject({
      fps: z.number().min(0).max(240).optional(),
      verticalRecoilDeg: z.number().min(-90).max(90).optional(),
      syncOffsetMs: z.number().min(-10_000).max(10_000).optional(),
      hoursBeforeBanAnnouncement: z.number().optional(),
    })
    .optional(),
})

async function findReel(req, res) {
  const { id } = req.params
  if (!OBJECT_ID.test(id)) {
    res.status(400).json({ error: 'Invalid reel id' })
    return null
  }
  const reel = await EvidenceReel.findById(id).lean()
  if (!reel) {
    res.status(404).json({ error: 'Reel not found' })
    return null
  }
  return reel
}

export function createAgentRouter({ rateLimiter }) {
  const router = Router()

  // Every tool endpoint shares the published rate limit.
  router.use(['/api/v2/reels/:id/telemetry', '/api/v2/reels/:id/ban-timeline', '/api/v2/appeals'], rateLimiter)

  // queryEvidenceTelemetry (read-only)
  router.get('/api/v2/reels/:id/telemetry', async (req, res) => {
    const reel = await findReel(req, res)
    if (!reel) return

    res.json({
      reelId: String(reel._id),
      player: reel.player,
      stage: reel.stage,
      fps: reel.fps,
      fpsStatus: classifyFps(reel.fps),
      verticalRecoilDeg: reel.verticalRecoilDeg,
      syncOffsetMs: reel.syncOffsetMs,
      sample: true,
      note: 'Sample telemetry, not real match data.',
    })
  })

  // compareBanTimeline (read-only)
  router.get('/api/v2/reels/:id/ban-timeline', async (req, res) => {
    const reel = await findReel(req, res)
    if (!reel) return

    const captured = new Date(reel.capturedAt)
    const banAnnounced = new Date(BAN_ANNOUNCED_AT)
    const hours = Math.round(((banAnnounced - captured) / 3_600_000) * 10) / 10

    res.json({
      reelId: String(reel._id),
      clipCapturedAt: captured.toISOString(),
      banAnnouncedAt: BAN_ANNOUNCED_AT,
      hoursBeforeBanAnnouncement: hours,
      events: caseEvents,
      note: 'Clip capture times are sample data; event dates come from the linked press reports. This comparison does not establish guilt or innocence.',
    })
  })

  // draftCommunityAppeal (write). Consent is enforced by the client tool before this call.
  router.post('/api/v2/appeals/drafts', async (req, res) => {
    const parsed = appealDraftSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid appeal draft',
        issues: parsed.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
      })
    }

    if (!(await EvidenceReel.exists({ _id: parsed.data.reelId }))) {
      return res.status(404).json({ error: 'Reel not found' })
    }

    const draft = await AppealDraft.create(parsed.data)
    res.status(201).json({
      draftId: String(draft._id),
      reelId: String(draft.reelId),
      status: draft.status,
      summary: draft.summary,
    })
  })

  return router
}
