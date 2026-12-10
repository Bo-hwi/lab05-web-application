import { z } from 'zod'
import { postJson } from './api.js'
import { consentBroker } from './consentBroker.js'
import { untrustedText } from './sanitize.js'
import { parseToolInput, toInputSchema } from './tools.js'

export const draftAppealSchema = z.strictObject({
  reelId: z
    .string()
    .regex(/^[a-f0-9]{24}$/i, 'reelId must be a 24-character hex ObjectId')
    .describe('The _id of the evidence reel the appeal refers to'),
  summary: z
    .string()
    .trim()
    .min(20)
    .max(1000)
    .describe('Neutral summary of the verified sample data, 20 to 1000 characters'),
  verifiedData: z
    .strictObject({
      fps: z.number().min(0).max(240).optional(),
      verticalRecoilDeg: z.number().min(-90).max(90).optional(),
      syncOffsetMs: z.number().min(-10_000).max(10_000).optional(),
      hoursBeforeBanAnnouncement: z.number().optional(),
    })
    .optional()
    .describe('Numbers returned by queryEvidenceTelemetry and compareBanTimeline'),
})

// Decision C6, two-layer consent gate.
// Layer 1: if the browser passes requestUserInteraction, the agent is paused and
// the page's own dialog runs inside it. Layer 2: otherwise the dialog runs directly.
// Either way nothing is written until a human clicks Approve.
export async function obtainConsent(context, details, requestDialog) {
  const showDialog = () => requestDialog(details, context.signal)
  if (typeof context.requestUserInteraction === 'function') {
    return Boolean(await context.requestUserInteraction(showDialog))
  }
  return showDialog()
}

export function createDraftAppealTool({ requestDialog = (details, signal) => consentBroker.request(details, signal) } = {}) {
  return {
    name: 'draftCommunityAppeal',
    description:
      'Stages a community appeal draft for one evidence reel. Write action: a human must approve it in the page before anything is saved. The draft is stored with status "staged" and is not published.',
    inputSchema: toInputSchema(draftAppealSchema),
    annotations: { readOnlyHint: false, consequentialHint: true, untrustedContentHint: true },
    async execute(input, context = {}) {
      // 1. Validate first: invalid input never reaches the human or the server.
      const payload = parseToolInput(draftAppealSchema, input)

      // 2. Human-in-the-loop consent before any write.
      const approved = await obtainConsent(
        context,
        {
          toolName: 'draftCommunityAppeal',
          reason: 'An AI agent wants to stage a community appeal draft.',
          payload,
        },
        requestDialog,
      )
      if (!approved) throw new Error('Action canceled by user')

      // 3. The write, cancellable by the agent's signal.
      const draft = await postJson('/api/v2/appeals/drafts', payload, context.signal)
      return JSON.stringify({
        draftId: draft.draftId,
        reelId: draft.reelId,
        status: draft.status,
        summary: untrustedText(draft.summary, 1000),
      })
    },
  }
}

export const draftCommunityAppeal = createDraftAppealTool()
