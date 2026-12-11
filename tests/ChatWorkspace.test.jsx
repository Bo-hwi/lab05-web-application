// @vitest-environment jsdom

import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import Pusher from 'pusher-js'
import ChatWorkspace from '../src/components/ChatWorkspace.jsx'
import { AppProvider } from '../src/context/AppProvider.jsx'

vi.mock('pusher-js', () => {
  const PusherMock = vi.fn(function PusherMock() {
    const handlers = {}
    const channel = { bind: vi.fn((event, handler) => (handlers[event] = handler)), unbind_all: vi.fn() }
    Object.assign(this, { handlers, channel, subscribe: vi.fn(() => channel), unsubscribe: vi.fn(), disconnect: vi.fn() })
  })
  return { default: PusherMock }
})

function fakeAuth(user) {
  return {
    available: true,
    onChange: (callback) => {
      callback(user)
      return () => {}
    },
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
  }
}

const signedInUser = { displayName: 'Ken', getIdToken: vi.fn(async () => 'id-token-123') }

function renderChat(user = null) {
  return render(
    <AppProvider>
      <ChatWorkspace authApi={fakeAuth(user)} />
    </AppProvider>,
  )
}

const serverMessage = {
  _id: 'srv-1',
  roomId: 'appeal-hub',
  text: 'Clip 3 needs a second look',
  senderName: 'Ken',
  role: 'member',
  createdAt: '2026-12-11T09:00:00.000Z',
}

beforeEach(() => {
  Pusher.mockClear()
  vi.stubEnv('VITE_PUSHER_KEY', 'k')
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1')
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init) => {
      if (init?.method === 'POST') return { ok: true, status: 201, json: async () => serverMessage }
      return { ok: true, status: 200, json: async () => [] }
    }),
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('ChatWorkspace', () => {
  it('lists both rooms and marks the active one with aria-pressed', () => {
    renderChat()
    const rooms = within(screen.getByRole('navigation', { name: 'Chat rooms' })).getAllByRole('button')

    expect(rooms.map((b) => b.querySelector('.chat-room-name').textContent)).toEqual([
      'Community Appeal Hub',
      'Hen Ho Nhung Khong Yeu',
    ])
    expect(rooms[0].getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(rooms[1])
    expect(screen.getByRole('heading', { name: 'Hen Ho Nhung Khong Yeu' })).toBeTruthy()
    expect(Pusher.mock.instances.at(-1).subscribe).toHaveBeenCalledWith('room-hen-ho-nhung-khong-yeu')
  })

  it('the drawer toggle exposes aria-expanded and aria-controls (decision C12)', () => {
    renderChat()
    const toggle = screen.getByRole('button', { name: 'Rooms' })
    const drawer = screen.getByRole('navigation', { name: 'Chat rooms' })

    expect(toggle.getAttribute('aria-controls')).toBe(drawer.id)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(drawer.dataset.open).toBe('false')

    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(drawer.dataset.open).toBe('true')

    fireEvent.click(within(drawer).getAllByRole('button')[1])
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
  })

  it('signed-out users can read but not send', () => {
    renderChat(null)
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeTruthy()
    expect(screen.getByLabelText('Sign in with Google to send messages').disabled).toBe(true)
  })

  it('sends with a Bearer token and shows the message once despite the Pusher echo', async () => {
    renderChat(signedInUser)
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Clip 3 needs a second look' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    await screen.findByText('Clip 3 needs a second look')
    const postCall = fetch.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(postCall[0]).toBe('/api/v2/rooms/appeal-hub/messages')
    expect(postCall[1].headers.Authorization).toBe('Bearer id-token-123')
    expect(JSON.parse(postCall[1].body)).toEqual({ text: 'Clip 3 needs a second look' })

    act(() => Pusher.mock.instances.at(-1).handlers['chat-message'](serverMessage))

    expect(screen.getAllByText('Clip 3 needs a second look')).toHaveLength(1)
    expect(screen.getByLabelText('Message').value).toBe('')
  })

  it('renders incoming messages in a polite live region with the role badge', () => {
    renderChat()
    const list = screen.getByRole('list', { name: 'Messages in Community Appeal Hub' })
    expect(list.getAttribute('aria-live')).toBe('polite')

    act(() =>
      Pusher.mock.instances.at(-1).handlers['chat-message']({ ...serverMessage, _id: 'srv-2', senderName: 'Mod', role: 'moderator' }),
    )

    expect(within(list).getByText('moderator')).toBeTruthy()
  })

  it('shows why Google sign-in failed instead of failing silently', async () => {
    const auth = fakeAuth(null)
    auth.signIn = vi.fn(async () => {
      throw Object.assign(new Error('Firebase: Error (auth/unauthorized-domain).'), { code: 'auth/unauthorized-domain' })
    })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <AppProvider>
        <ChatWorkspace authApi={auth} />
      </AppProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Sign in with Google' }))

    expect((await screen.findByRole('alert')).textContent).toMatch(/auth\/unauthorized-domain.*Authorized domains/)
  })

  it('reports a rejected send without losing the draft', async () => {
    fetch.mockImplementation(async (url, init) =>
      init?.method === 'POST'
        ? { ok: false, status: 401, json: async () => ({ error: 'Unauthorized' }) }
        : { ok: true, status: 200, json: async () => [] },
    )
    renderChat(signedInUser)
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'hello' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(await screen.findByText('Message not sent: Unauthorized (HTTP 401)')).toBeTruthy()
    expect(screen.getByLabelText('Message').value).toBe('hello')
  })
})
