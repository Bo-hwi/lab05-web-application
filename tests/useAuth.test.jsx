// @vitest-environment jsdom

import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { useAuth } from '../src/hooks/useAuth.js'

function createFakeAuth() {
  let listener = null
  const unsubscribe = vi.fn()
  return {
    available: true,
    unsubscribe,
    onChange: vi.fn((callback) => {
      listener = callback
      return unsubscribe
    }),
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    emit: (user) => act(() => listener(user)),
  }
}

function Probe({ authApi }) {
  const { user, ready } = useAuth(authApi)
  return <p>{!ready ? 'loading' : user ? `signed in as ${user.displayName}` : 'signed out'}</p>
}

afterEach(cleanup)

describe('useAuth', () => {
  it('follows onAuthStateChanged', () => {
    const fake = createFakeAuth()
    render(<Probe authApi={fake} />)
    expect(screen.getByText('loading')).toBeTruthy()

    fake.emit({ displayName: 'Ken' })
    expect(screen.getByText('signed in as Ken')).toBeTruthy()

    fake.emit(null)
    expect(screen.getByText('signed out')).toBeTruthy()
  })

  it('unsubscribes on unmount', () => {
    const fake = createFakeAuth()
    const { unmount } = render(<Probe authApi={fake} />)
    unmount()
    expect(fake.unsubscribe).toHaveBeenCalledTimes(1)
  })
})
