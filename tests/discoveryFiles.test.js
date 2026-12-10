import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8')
const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8')

describe('public/llms.txt (slide 31)', () => {
  it('lists every endpoint and every tool', () => {
    for (const text of [
      'GET /api/v2/reels',
      'GET /api/v2/reels/{id}/telemetry',
      'GET /api/v2/reels/{id}/ban-timeline',
      'POST /api/v2/appeals/drafts',
      'queryEvidenceTelemetry',
      'compareBanTimeline',
      'draftCommunityAppeal',
    ]) {
      expect(llms).toContain(text)
    }
  })

  it('states the safety policies and the rate limit', () => {
    expect(llms).toMatch(/Mutation restriction/)
    expect(llms).toMatch(/100 requests per minute/)
    expect(llms).toMatch(/"untrusted": true/)
    expect(llms).toMatch(/sample data/)
  })
})

describe('public/robots.txt', () => {
  it('allows llms.txt and disallows the API', () => {
    expect(robots).toMatch(/^Allow: \/llms\.txt$/m)
    expect(robots).toMatch(/^Disallow: \/api\/$/m)
  })
})
