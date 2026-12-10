import { describe, expect, it, vi } from 'vitest'
import { createActivityLog, withActivity } from '../src/agent/activityLog.js'

function statuses(log) {
  return log.getSnapshot().map((entry) => `${entry.tool}:${entry.status}`).reverse()
}

describe('withActivity', () => {
  it('logs started then succeeded and keeps the tool name and result', async () => {
    const log = createActivityLog()
    const tool = withActivity({ name: 'demo', execute: vi.fn(async () => 'ok') }, log)

    expect(tool.name).toBe('demo')
    await expect(tool.execute({}, {})).resolves.toBe('ok')
    expect(statuses(log)).toEqual(['demo:started', 'demo:succeeded'])
  })

  it('logs a denied write as canceled and rethrows', async () => {
    const log = createActivityLog()
    const tool = withActivity(
      { name: 'draftCommunityAppeal', execute: async () => { throw new Error('Action canceled by user') } },
      log,
    )

    await expect(tool.execute({}, {})).rejects.toThrow('Action canceled by user')
    expect(statuses(log)).toEqual(['draftCommunityAppeal:started', 'draftCommunityAppeal:canceled'])
  })

  it('logs other errors as failed with the message', async () => {
    const log = createActivityLog()
    const tool = withActivity({ name: 'demo', execute: async () => { throw new Error('Reel not found (HTTP 404)') } }, log)

    await expect(tool.execute({}, {})).rejects.toThrow()
    expect(log.getSnapshot()[0]).toMatchObject({ status: 'failed', detail: 'Reel not found (HTTP 404)' })
  })

  it('keeps only the 20 newest entries', () => {
    const log = createActivityLog()
    for (let i = 0; i < 25; i += 1) log.record({ tool: `t${i}`, status: 'started' })
    expect(log.getSnapshot()).toHaveLength(20)
    expect(log.getSnapshot()[0].tool).toBe('t24')
  })
})
