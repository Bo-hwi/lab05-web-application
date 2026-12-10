import { z } from 'zod'
import { getJson } from './api.js'
import { untrustedText } from './sanitize.js'

const reelIdSchema = z
  .string()
  .regex(/^[a-f0-9]{24}$/i, 'reelId must be a 24-character hex ObjectId')
  .describe('The _id of an evidence reel, as listed by GET /api/v2/reels')

export const reelInputSchema = z.strictObject({ reelId: reelIdSchema })

// Decision C5: publish JSON Schema for the browser, validate with Zod inside execute.
export function toInputSchema(schema) {
  const jsonSchema = z.toJSONSchema(schema)
  delete jsonSchema.$schema
  return jsonSchema
}

export function parseToolInput(schema, input) {
  let value = input
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      throw new Error('Invalid input: expected a JSON object')
    }
  }
  const result = schema.safeParse(value)
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`)
      .join('; ')
    throw new Error(`Invalid input: ${details}`)
  }
  return result.data
}

export const queryEvidenceTelemetry = {
  name: 'queryEvidenceTelemetry',
  description:
    'Returns sample fps stability, vertical recoil and sync offset telemetry for one evidence reel. Read-only. Values are sample data, not real match data.',
  inputSchema: toInputSchema(reelInputSchema),
  // Decision C4: hints live in annotations, not at the top level.
  annotations: { readOnlyHint: true, untrustedContentHint: true },
  async execute(input, { signal } = {}) {
    const { reelId } = parseToolInput(reelInputSchema, input)
    const data = await getJson(`/api/v2/reels/${reelId}/telemetry`, signal)
    return JSON.stringify({
      reelId: data.reelId,
      player: untrustedText(data.player, 40),
      stage: untrustedText(data.stage, 40),
      fps: data.fps,
      fpsStatus: data.fpsStatus,
      verticalRecoilDeg: data.verticalRecoilDeg,
      syncOffsetMs: data.syncOffsetMs,
      sample: true,
    })
  },
}

export const compareBanTimeline = {
  name: 'compareBanTimeline',
  description:
    'Compares a reel’s sample capture time with the press-reported KRAFTON ban announcement and returns the sourced events. Read-only. Does not establish guilt or innocence.',
  inputSchema: toInputSchema(reelInputSchema),
  annotations: { readOnlyHint: true, untrustedContentHint: true },
  async execute(input, { signal } = {}) {
    const { reelId } = parseToolInput(reelInputSchema, input)
    const data = await getJson(`/api/v2/reels/${reelId}/ban-timeline`, signal)
    return JSON.stringify({
      reelId: data.reelId,
      clipCapturedAt: data.clipCapturedAt,
      banAnnouncedAt: data.banAnnouncedAt,
      hoursBeforeBanAnnouncement: data.hoursBeforeBanAnnouncement,
      events: data.events.map((event) => ({
        date: event.date,
        title: untrustedText(event.title, 200),
        url: event.url,
      })),
      note: untrustedText(data.note, 300),
    })
  },
}

export const readOnlyTools = [queryEvidenceTelemetry, compareBanTimeline]
