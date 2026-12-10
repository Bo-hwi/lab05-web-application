import { classifyFps } from '../lib/telemetry.js'

const BADGE_TEXT = {
  NOMINAL: 'Nominal (≥ 59.4 fps)',
  MARGINAL: 'Marginal (55–59.4 fps)',
  DESYNC: 'Desync (< 55 fps)',
  UNKNOWN: 'No fps data',
}

export function RecoilTelemetryHud({ telemetry }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry
  // Derived during render: no state, no effect.
  const badge = classifyFps(fps)
  const ticker = `FPS ${fps} | RECOIL ${verticalRecoilDeg}° | SYNC ${syncOffsetMs} ms | `

  return (
    <div className="hud" aria-label="Recoil telemetry">
      <dl className="hud-metrics">
        <div>
          <dt>fps</dt>
          <dd>{fps}</dd>
        </div>
        <div>
          <dt>Vertical recoil</dt>
          <dd>{verticalRecoilDeg}°</dd>
        </div>
        <div>
          <dt>Sync offset</dt>
          <dd>{syncOffsetMs} ms</dd>
        </div>
      </dl>

      {/* Status uses text and colour, never colour alone. */}
      <p className={`hud-badge hud-badge--${badge.toLowerCase()}`}>{BADGE_TEXT[badge]}</p>

      <div className="hud-ticker" aria-hidden="true">
        <span className="hud-ticker-track">
          {ticker}
          {ticker}
        </span>
      </div>

      <p className="hud-disclaimer">Sample telemetry — not real match data</p>
    </div>
  )
}
