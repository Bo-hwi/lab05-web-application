// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ReelCard } from '../src/components/ReelCard.jsx'
import { AppProvider } from '../src/context/AppProvider.jsx'

const observers = []

class MockIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback
    this.options = options
    this.observe = vi.fn()
    this.disconnect = vi.fn()
    observers.push(this)
  }

  trigger(entry) {
    this.callback([entry], this)
  }
}

const reel = {
  _id: '0123456789abcdef01234567',
  videoUrl: 'https://example.com/video.mp4',
  title: 'Test reel',
  player: 'Himass',
  stage: 'final',
  fps: 60,
  verticalRecoilDeg: 14.2,
  syncOffsetMs: 0,
  endorsements: 3,
}

function renderCard(props = {}) {
  return render(
    <AppProvider>
      <ReelCard reel={reel} {...props} />
    </AppProvider>,
  )
}

describe('ReelCard', () => {
  beforeEach(() => {
    observers.length = 0
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      writable: true,
      value: MockIntersectionObserver,
    })
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    delete window.IntersectionObserver
  })

  it('plays at the 0.75 visibility threshold and pauses below it', () => {
    const { container } = renderCard()
    const video = container.querySelector('video')
    const observer = observers[0]

    expect(observer.options.threshold).toBe(0.75)

    observer.trigger({ isIntersecting: true, intersectionRatio: 0.74 })
    expect(video.pause).toHaveBeenCalledTimes(1)

    observer.trigger({ isIntersecting: true, intersectionRatio: 0.75 })
    expect(video.play).toHaveBeenCalledTimes(1)

    observer.trigger({ isIntersecting: false, intersectionRatio: 0 })
    expect(video.pause).toHaveBeenCalledTimes(2)
  })

  it('mutes and retries once when autoplay is rejected (decision C12)', async () => {
    HTMLMediaElement.prototype.play.mockRejectedValueOnce(new Error('NotAllowedError'))
    const { container } = renderCard()
    const video = container.querySelector('video')

    observers[0].trigger({ isIntersecting: true, intersectionRatio: 1 })

    await waitFor(() => expect(video.play).toHaveBeenCalledTimes(2))
    expect(video.muted).toBe(true)
  })

  it('disconnects the observer and pauses the video on unmount', () => {
    const { unmount, container } = renderCard()
    const video = container.querySelector('video')
    const observer = observers[0]

    unmount()

    expect(observer.disconnect).toHaveBeenCalledTimes(1)
    expect(video.pause).toHaveBeenCalled()
  })

  it('exposes playback state with aria-pressed', () => {
    const { container } = renderCard()
    const video = container.querySelector('video')
    const toggle = screen.getByRole('button', { name: 'Toggle reel playback' })

    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    fireEvent.play(video)
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    fireEvent.pause(video)
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
  })

  it('toggles audio', () => {
    const { container } = renderCard()
    const video = container.querySelector('video')

    expect(video.muted).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Unmute audio' }))
    expect(video.muted).toBe(false)
    expect(screen.getByText('Audio on')).toBeTruthy()
  })

  it('shows a fallback message when the video fails to load', () => {
    const { container } = renderCard()
    expect(screen.queryByText(/Video unavailable/)).toBeNull()

    fireEvent.error(container.querySelector('video'))

    expect(screen.getByText(/Video unavailable/).getAttribute('role')).toBe('status')
  })

  it('shows "Already endorsed" when the API answers 409', async () => {
    const fetchMock = vi.fn(async () => ({ ok: false, status: 409, json: async () => ({}) }))
    vi.stubGlobal('fetch', fetchMock)
    renderCard()

    fireEvent.click(screen.getByRole('button', { name: 'Endorse appeal' }))

    expect(await screen.findByText('Already endorsed')).toBeTruthy()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(`/api/v2/reels/${reel._id}/endorse`)
    expect(init.method).toBe('PATCH')
    expect(init.headers['X-Voter-Id']).toMatch(/^[0-9a-f-]{36}$/)
  })
})
