// Same thresholds as the client (decision C4 of Homework 1).
export function classifyFps(fps) {
  if (typeof fps !== 'number' || Number.isNaN(fps)) return 'UNKNOWN'
  if (fps >= 59.4) return 'NOMINAL'
  if (fps >= 55) return 'MARGINAL'
  return 'DESYNC'
}
