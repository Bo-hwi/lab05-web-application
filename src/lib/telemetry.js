// Decision C4: closes the 59–59.4 gap left by the slide 30 labels.
export function classifyFps(fps) {
  if (typeof fps !== 'number' || Number.isNaN(fps)) return 'UNKNOWN'
  if (fps >= 59.4) return 'NOMINAL'
  if (fps >= 55) return 'MARGINAL'
  return 'DESYNC'
}
