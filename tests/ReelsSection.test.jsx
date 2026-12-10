// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ReelsSection } from '../src/components/ReelsSection.jsx'
import { AppProvider } from '../src/context/AppProvider.jsx'

function makeReel(id, player, stage) {
  return {
    _id: id,
    title: `${player} ${stage} ${id}`,
    videoUrl: 'https://example.com/video.mp4',
    player,
    stage,
    fps: 60,
    verticalRecoilDeg: 14,
    syncOffsetMs: 0,
    endorsements: 0,
  }
}

const reels = [
  makeReel('r1', 'Himass', 'qualifier'),
  makeReel('r2', 'TanVuu', 'qualifier'),
  makeReel('r3', 'Himass', 'final'),
  makeReel('r4', 'TanVuu', 'final'),
]

function stubFetch(body = reels) {
  const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => body }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderSection() {
  return render(
    <AppProvider>
      <ReelsSection />
    </AppProvider>,
  )
}

function reelTitles() {
  return screen.queryAllByRole('article').map((card) => card.querySelector('h2').textContent)
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('ReelsSection', () => {
  it('fetches reels with an AbortController signal', async () => {
    const fetchMock = stubFetch()
    renderSection()

    expect(await screen.findByText('4 reels match the filters')).toBeTruthy()
    const [url, init] = fetchMock.mock.calls.at(-1)
    expect(url).toBe('/api/v2/reels')
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('aborts the request when unmounted', () => {
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)
    const { unmount } = renderSection()
    const { signal } = fetchMock.mock.calls.at(-1)[1]

    unmount()

    expect(signal.aborted).toBe(true)
  })

  it('filters by player and stage during render, keyed by _id', async () => {
    stubFetch()
    renderSection()
    await screen.findByText('4 reels match the filters')

    fireEvent.click(screen.getByRole('button', { name: 'Himass' }))
    expect(screen.getByRole('button', { name: 'Himass' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('2 reels match the filters')).toBeTruthy()
    expect(reelTitles()).toEqual(['Himass qualifier r1', 'Himass final r3'])

    fireEvent.click(screen.getByRole('button', { name: 'Final' }))
    expect(reelTitles()).toEqual(['Himass final r3'])
  })

  it('paginates the filtered list and resets to page 1 on a new filter', async () => {
    stubFetch()
    renderSection()
    await screen.findByText('4 reels match the filters')

    expect(screen.getByText('Page 1 of 2')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Page 2 of 2')).toBeTruthy()
    expect(reelTitles()).toEqual(['TanVuu final r4'])

    fireEvent.click(screen.getByRole('button', { name: 'TanVuu' }))
    expect(screen.getByText('Page 1 of 1')).toBeTruthy()
  })

  it('reports a failed request', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })))
    renderSection()
    expect(await screen.findByText('Could not load reels: Request failed with status 500')).toBeTruthy()
  })
})
