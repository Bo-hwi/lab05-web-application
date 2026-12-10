// @vitest-environment jsdom

import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { readOnlyTools } from '../src/agent/tools.js'
import { AgentBridge } from '../src/components/AgentBridge.jsx'
import { useEvidenceMcp } from '../src/hooks/useEvidenceMcp.js'

function createModelContext({ legacy = false } = {}) {
  const context = {
    registerTool: vi.fn(async () => undefined),
  }
  if (legacy) context.unregisterTool = vi.fn()
  return context
}

function activeTools(context) {
  return context.registerTool.mock.calls
    .filter(([, options]) => !options.signal.aborted)
    .map(([tool]) => tool.name)
}

function Probe({ tools, onError }) {
  useEvidenceMcp(tools, onError)
  return null
}

afterEach(() => {
  cleanup()
  delete document.modelContext
})

describe('useEvidenceMcp lifecycle', () => {
  it('registers all three tools with an AbortSignal', async () => {
    const context = createModelContext()
    document.modelContext = context

    render(<AgentBridge />)
    await vi.waitFor(() => expect(context.registerTool).toHaveBeenCalledTimes(3))

    expect(activeTools(context)).toEqual(['queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal'])
    for (const [, options] of context.registerTool.mock.calls) {
      expect(options.signal).toBeInstanceOf(AbortSignal)
    }
  })

  it('aborts the signal on unmount, so no tool stays registered', async () => {
    const context = createModelContext()
    document.modelContext = context

    const { unmount } = render(<AgentBridge />)
    await vi.waitFor(() => expect(context.registerTool).toHaveBeenCalledTimes(3))
    unmount()

    expect(activeTools(context)).toEqual([])
  })

  it('also calls the legacy unregisterTool when a browser still has it', async () => {
    const context = createModelContext({ legacy: true })
    document.modelContext = context

    const { unmount } = render(<AgentBridge />)
    await vi.waitFor(() => expect(context.registerTool).toHaveBeenCalledTimes(3))
    unmount()

    expect(context.unregisterTool.mock.calls.map(([name]) => name)).toEqual([
      'queryEvidenceTelemetry',
      'compareBanTimeline',
      'draftCommunityAppeal',
    ])
  })

  it('leaves exactly one live registration per tool under StrictMode', async () => {
    const context = createModelContext()
    document.modelContext = context

    render(
      <StrictMode>
        <AgentBridge />
      </StrictMode>,
    )
    await vi.waitFor(() => expect(context.registerTool.mock.calls.length).toBeGreaterThanOrEqual(3))

    expect(activeTools(context)).toEqual(['queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal'])
  })

  it('does nothing and throws nothing without WebMCP (fallback guard)', () => {
    expect(() => render(<AgentBridge />)).not.toThrow()
  })

  it('reports a rejected registration instead of crashing', async () => {
    const context = { registerTool: vi.fn(async () => { throw new Error('denied') }) }
    document.modelContext = context
    const onError = vi.fn()

    render(<Probe tools={readOnlyTools} onError={onError} />)

    await vi.waitFor(() => expect(onError).toHaveBeenCalledTimes(2))
    expect(onError.mock.calls[0][0]).toBe('queryEvidenceTelemetry')
  })
})
