// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ReelCard } from '../src/components/ReelCard.jsx'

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
  _id: 'reel-1',
  videoSrc: 'https://example.com/video.mp4',
  title: 'Test reel',
  creator: 'Test creator',
  caption: 'Test caption',
}

describe('ReelCard', () => {
  beforeEach(() => {
    observers.length = 0

    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      writable: true,
      value: MockIntersectionObserver,
    })

    vi.spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined)

    vi.spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {})
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    delete window.IntersectionObserver
  })

  it('plays the reel at the visibility threshold and pauses it below the threshold', () => {
    const { container } = render(<ReelCard reel={reel} />)
    const video = container.querySelector('video')
    const observer = observers[0]

    expect(observer.options.threshold).toBe(0.75)

    observer.trigger({
      isIntersecting: true,
      intersectionRatio: 0.74,
    })

    expect(video.pause).toHaveBeenCalledTimes(1)

    observer.trigger({
      isIntersecting: true,
      intersectionRatio: 0.75,
    })

    expect(video.play).toHaveBeenCalledTimes(1)

    observer.trigger({
      isIntersecting: false,
      intersectionRatio: 0,
    })

    expect(video.pause).toHaveBeenCalledTimes(2)
  })

  it('disconnects the observer and pauses the video when unmounted', () => {
    const { unmount } = render(<ReelCard reel={reel} />)
    const video = document.querySelector('video')
    const observer = observers[0]

    unmount()

    expect(observer.disconnect).toHaveBeenCalledTimes(1)
    expect(video.pause).toHaveBeenCalled()
  })

  it('toggles the audio button and video mute state', () => {
    const { container } = render(<ReelCard reel={reel} />)
    const video = container.querySelector('video')

    expect(video.muted).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Unmute audio' }))

    expect(video.muted).toBe(false)
    expect(screen.getByText('Audio on')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Mute audio' }))

    expect(video.muted).toBe(true)
    expect(screen.getByText('Audio muted')).toBeTruthy()
  })
})