// Fixed-window limiter, in memory, keyed by client IP (decision C9).
// Enforces the "100 requests per minute" policy published in llms.txt.
export function createRateLimiter({ limit = 100, windowMs = 60_000, now = Date.now } = {}) {
  const windows = new Map()

  return function rateLimit(req, res, next) {
    const key = req.ip ?? 'unknown'
    const current = now()
    let entry = windows.get(key)

    if (!entry || current >= entry.resetAt) {
      entry = { count: 0, resetAt: current + windowMs }
      windows.set(key, entry)
    }

    entry.count += 1
    const remaining = Math.max(0, limit - entry.count)
    res.set('RateLimit-Limit', String(limit))
    res.set('RateLimit-Remaining', String(remaining))

    if (entry.count > limit) {
      const retryAfter = Math.ceil((entry.resetAt - current) / 1000)
      res.set('Retry-After', String(retryAfter))
      return res.status(429).json({ error: 'Too many requests', retryAfterSeconds: retryAfter })
    }

    next()
  }
}
