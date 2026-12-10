import { afterEach, describe, expect, it, vi } from 'vitest'
import { compareBanTimeline, queryEvidenceTelemetry, readOnlyTools } from '../src/agent/tools.js'

const reelId = '0123456789abcdef01234567'

function stubFetch(body, status = 200) {
  const fetchMock = vi.fn(async () => ({ ok: status < 400, status, json: async () => body }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('read-only tool definitions', () => {
  it.each(readOnlyTools.map((tool) => [tool.name, tool]))('%s publishes JSON Schema and read-only hints', (_name, tool) => {
    expect(tool.inputSchema.type).toBe('object')
    expect(tool.inputSchema.required).toEqual(['reelId'])
    expect(tool.inputSchema.additionalProperties).toBe(false)
    expect(tool.inputSchema.$schema).toBeUndefined()
    // Decision C4: hints sit in annotations, never at the top level.
    expect(tool.annotations).toEqual({ readOnlyHint: true, untrustedContentHint: true })
    expect(tool.readOnlyHint).toBeUndefined()
  })
})

describe('queryEvidenceTelemetry.execute', () => {
  it('rejects invalid input without any request', async () => {
    const fetchMock = stubFetch({})
    await expect(queryEvidenceTelemetry.execute({ reelId: 'x' })).rejects.toThrow(/Invalid input: reelId/)
    await expect(queryEvidenceTelemetry.execute({ reelId, extra: 1 })).rejects.toThrow(/Invalid input/)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('passes the abort signal to fetch and returns sanitized JSON', async () => {
    const fetchMock = stubFetch({
      reelId,
      player: 'Himass\u0007',
      stage: 'final',
      fps: 57.2,
      fpsStatus: 'MARGINAL',
      verticalRecoilDeg: 15.1,
      syncOffsetMs: 12,
    })
    const controller = new AbortController()

    const output = JSON.parse(await queryEvidenceTelemetry.execute({ reelId }, { signal: controller.signal }))

    expect(fetchMock).toHaveBeenCalledWith(`/api/v2/reels/${reelId}/telemetry`, { signal: controller.signal })
    expect(output.fpsStatus).toBe('MARGINAL')
    expect(output.player).toEqual({ untrusted: true, text: 'Himass' })
    expect(output.sample).toBe(true)
  })

  it('accepts input given as a JSON string', async () => {
    stubFetch({ reelId, player: 'TanVuu', stage: 'group', fps: 60, fpsStatus: 'NOMINAL', verticalRecoilDeg: 1, syncOffsetMs: 0 })
    const output = JSON.parse(await queryEvidenceTelemetry.execute(JSON.stringify({ reelId })))
    expect(output.fpsStatus).toBe('NOMINAL')
  })

  it('surfaces server errors', async () => {
    stubFetch({ error: 'Reel not found' }, 404)
    await expect(queryEvidenceTelemetry.execute({ reelId })).rejects.toThrow('Reel not found (HTTP 404)')
  })
})

describe('compareBanTimeline.execute', () => {
  it('returns the comparison with sourced events marked untrusted', async () => {
    stubFetch({
      reelId,
      clipCapturedAt: '2026-09-20T00:00:00.000Z',
      banAnnouncedAt: '2026-09-23T00:00:00.000Z',
      hoursBeforeBanAnnouncement: 72,
      events: [{ date: '2026-09-23', title: 'Ban announced', url: 'https://www.invenglobal.com/articles/26456' }],
      note: 'Does not establish guilt or innocence.',
    })

    const output = JSON.parse(await compareBanTimeline.execute({ reelId }))

    expect(output.hoursBeforeBanAnnouncement).toBe(72)
    expect(output.events[0].title).toEqual({ untrusted: true, text: 'Ban announced' })
    expect(output.events[0].url).toBe('https://www.invenglobal.com/articles/26456')
  })
})
