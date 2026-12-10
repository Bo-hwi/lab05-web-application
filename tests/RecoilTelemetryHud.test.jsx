// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { RecoilTelemetryHud } from '../src/components/RecoilTelemetryHud.jsx'

afterEach(cleanup)

describe('RecoilTelemetryHud', () => {
  it('shows the three metrics, a text badge and the sample-data label', () => {
    render(<RecoilTelemetryHud telemetry={{ fps: 57.2, verticalRecoilDeg: 15.1, syncOffsetMs: 12 }} />)

    expect(screen.getByText('57.2')).toBeTruthy()
    expect(screen.getByText('15.1°')).toBeTruthy()
    expect(screen.getByText('12 ms')).toBeTruthy()
    expect(screen.getByText('Marginal (55–59.4 fps)')).toBeTruthy()
    expect(screen.getByText('Sample telemetry — not real match data')).toBeTruthy()
  })

  it('marks desync below 55 fps', () => {
    render(<RecoilTelemetryHud telemetry={{ fps: 53.8, verticalRecoilDeg: 16.4, syncOffsetMs: 38 }} />)
    expect(screen.getByText('Desync (< 55 fps)').className).toContain('hud-badge--desync')
  })
})
