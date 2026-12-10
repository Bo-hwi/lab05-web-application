import { describe, expect, it } from 'vitest'
import { classifyFps } from '../src/lib/telemetry.js'

describe('classifyFps boundaries (decision C4)', () => {
  it.each([
    [60, 'NOMINAL'],
    [59.4, 'NOMINAL'],
    [59.39, 'MARGINAL'],
    [55, 'MARGINAL'],
    [54.9, 'DESYNC'],
  ])('%s fps → %s', (fps, expected) => {
    expect(classifyFps(fps)).toBe(expected)
  })

  it('returns UNKNOWN for missing data', () => {
    expect(classifyFps(undefined)).toBe('UNKNOWN')
    expect(classifyFps(Number.NaN)).toBe('UNKNOWN')
  })
})
