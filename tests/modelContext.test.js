// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { getModelContext } from '../src/agent/modelContext.js'

afterEach(() => {
  delete document.modelContext
  delete navigator.modelContext
})

describe('getModelContext (decision C2)', () => {
  it('prefers document.modelContext', () => {
    const current = { registerTool() {} }
    document.modelContext = current
    navigator.modelContext = { registerTool() {} }
    expect(getModelContext()).toBe(current)
  })

  it('falls back to the deprecated navigator.modelContext', () => {
    const legacy = { registerTool() {} }
    navigator.modelContext = legacy
    expect(getModelContext()).toBe(legacy)
  })

  it('returns null when the browser has no WebMCP', () => {
    expect(getModelContext()).toBeNull()
  })
})
