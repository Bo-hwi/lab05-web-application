import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDraftAppealTool } from '../src/agent/draftAppealTool.js'

const reelId = '0123456789abcdef01234567'
const validInput = {
  reelId,
  summary: 'Community request to review the sample handcam evidence for this clip.',
  verifiedData: { fps: 57.2, hoursBeforeBanAnnouncement: 72 },
}

function stubFetch() {
  const fetchMock = vi.fn(async (_url, init) => ({
    ok: true,
    status: 201,
    json: async () => ({ draftId: 'd1', reelId, status: 'staged', summary: JSON.parse(init.body).summary }),
  }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('draftCommunityAppeal definition', () => {
  it('is marked as a consequential write tool', () => {
    const tool = createDraftAppealTool()
    expect(tool.annotations).toEqual({ readOnlyHint: false, consequentialHint: true, untrustedContentHint: true })
    expect(tool.inputSchema.required).toEqual(['reelId', 'summary'])
    expect(tool.inputSchema.additionalProperties).toBe(false)
  })
})

describe('draftCommunityAppeal consent gate (slide 29 item 05)', () => {
  it('invalid input → validation error, no dialog, no request', async () => {
    const fetchMock = stubFetch()
    const requestDialog = vi.fn()
    const tool = createDraftAppealTool({ requestDialog })

    await expect(tool.execute({ reelId, summary: 'too short' })).rejects.toThrow(/Invalid input: summary/)
    await expect(tool.execute({ ...validInput, status: 'published' })).rejects.toThrow(/Invalid input/)

    expect(requestDialog).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('Deny → "Action canceled by user" and zero network requests', async () => {
    const fetchMock = stubFetch()
    const tool = createDraftAppealTool({ requestDialog: vi.fn(async () => false) })

    await expect(tool.execute(validInput)).rejects.toThrow('Action canceled by user')

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('Approve → exactly one POST with the validated payload', async () => {
    const fetchMock = stubFetch()
    const requestDialog = vi.fn(async () => true)
    const tool = createDraftAppealTool({ requestDialog })

    const output = JSON.parse(await tool.execute(validInput))

    expect(requestDialog).toHaveBeenCalledTimes(1)
    expect(requestDialog.mock.calls[0][0].payload).toEqual(validInput)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/v2/appeals/drafts')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual(validInput)
    expect(output.status).toBe('staged')
    expect(output.summary.untrusted).toBe(true)
  })

  it('consent comes before the write: the POST starts only after approval', async () => {
    const fetchMock = stubFetch()
    let approve
    const tool = createDraftAppealTool({ requestDialog: () => new Promise((resolve) => (approve = resolve)) })

    const run = tool.execute(validInput)
    await Promise.resolve()
    expect(fetchMock).not.toHaveBeenCalled()

    approve(true)
    await run
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('runs the page dialog inside requestUserInteraction when the browser provides it', async () => {
    stubFetch()
    const requestDialog = vi.fn(async () => true)
    const requestUserInteraction = vi.fn(async (callback) => callback())
    const tool = createDraftAppealTool({ requestDialog })

    await tool.execute(validInput, { requestUserInteraction })

    expect(requestUserInteraction).toHaveBeenCalledTimes(1)
    expect(requestDialog).toHaveBeenCalledTimes(1)
  })

  it('passes the agent signal to the dialog and to fetch', async () => {
    const fetchMock = stubFetch()
    const requestDialog = vi.fn(async () => true)
    const controller = new AbortController()
    const tool = createDraftAppealTool({ requestDialog })

    await tool.execute(validInput, { signal: controller.signal })

    expect(requestDialog.mock.calls[0][1]).toBe(controller.signal)
    expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal)
  })
})
