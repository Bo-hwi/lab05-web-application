import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { createRateLimiter } from '../middleware/rateLimit.js'

function fakeResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    set(name, value) {
      this.headers[name] = value
    },
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
}

function hit(limiter, ip = '1.2.3.4') {
  const res = fakeResponse()
  let passed = false
  limiter({ ip }, res, () => {
    passed = true
  })
  return { res, passed }
}

describe('createRateLimiter', () => {
  test('allows the limit, blocks the next request, and resets after the window', () => {
    let clock = 0
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => clock })

    assert.equal(hit(limiter).passed, true)
    assert.equal(hit(limiter).passed, true)

    const blocked = hit(limiter)
    assert.equal(blocked.passed, false)
    assert.equal(blocked.res.statusCode, 429)
    assert.equal(blocked.res.headers['Retry-After'], '1')

    clock = 1000
    assert.equal(hit(limiter).passed, true)
  })

  test('counts each client IP separately', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, now: () => 0 })

    assert.equal(hit(limiter, '10.0.0.1').passed, true)
    assert.equal(hit(limiter, '10.0.0.2').passed, true)
    assert.equal(hit(limiter, '10.0.0.1').passed, false)
  })
})
