// @vitest-environment jsdom

import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import Pusher from 'pusher-js'
import { AppProvider } from '../src/context/AppProvider.jsx'
import { useAppState } from '../src/context/hooks.js'
import { useRealtimeRoom } from '../src/hooks/useRealtimeRoom.js'

// Mocked pusher-js: every `new Pusher()` is one WebSocket connection.
vi.mock('pusher-js', () => {
  const PusherMock = vi.fn(function PusherMock(key, options) {
    const handlers = {}
    const channel = {
      bind: vi.fn((event, handler) => {
        handlers[event] = handler
      }),
      unbind_all: vi.fn(),
    }
    Object.assign(this, {
      key,
      options,
      channel,
      handlers,
      subscribe: vi.fn(() => channel),
      unsubscribe: vi.fn(),
      disconnect: vi.fn(),
    })
  })
  return { default: PusherMock }
})

function Probe({ roomId }) {
  useRealtimeRoom(roomId)
  const { messagesByRoom } = useAppState()
  return <p data-testid="count">{(messagesByRoom[roomId] ?? []).length}</p>
}

function renderRoom(roomId) {
  const utils = render(
    <AppProvider>
      <Probe roomId={roomId} />
    </AppProvider>,
  )
  const rerenderRoom = (nextRoom) =>
    utils.rerender(
      <AppProvider>
        <Probe roomId={nextRoom} />
      </AppProvider>,
    )
  return { ...utils, rerenderRoom }
}

const instances = () => Pusher.mock.instances

function deliver(instance, i, roomId = 'appeal-hub') {
  act(() => {
    instance.handlers['chat-message']({
      _id: `m${i}`,
      roomId,
      text: `message ${i}`,
      senderName: 'Ken',
      role: 'member',
      createdAt: new Date(Date.UTC(2026, 11, 11, 0, 0, i)).toISOString(),
    })
  })
}

beforeEach(() => {
  Pusher.mockClear()
  vi.stubEnv('VITE_PUSHER_KEY', 'test-key')
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1')
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => [] })))
})

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('useRealtimeRoom (slide 29 item 01 regression)', () => {
  it('20 incoming messages use exactly one connection', () => {
    renderRoom('appeal-hub')
    const [connection] = instances()

    for (let i = 0; i < 20; i += 1) deliver(connection, i)

    expect(screen.getByTestId('count').textContent).toBe('20')
    expect(Pusher).toHaveBeenCalledTimes(1)
    expect(connection.disconnect).not.toHaveBeenCalled()
  })

  it('subscribes to room-<id> and binds the chat-message event (decision C1)', () => {
    renderRoom('hen-ho-nhung-khong-yeu')
    const [connection] = instances()

    expect(Pusher).toHaveBeenCalledWith('test-key', { cluster: 'ap1' })
    expect(connection.subscribe).toHaveBeenCalledWith('room-hen-ho-nhung-khong-yeu')
    expect(connection.channel.bind).toHaveBeenCalledWith('chat-message', expect.any(Function))
  })

  it('switching rooms disconnects once and opens one new connection', () => {
    const { rerenderRoom } = renderRoom('appeal-hub')
    const [first] = instances()

    rerenderRoom('hen-ho-nhung-khong-yeu')

    expect(first.channel.unbind_all).toHaveBeenCalledTimes(1)
    expect(first.unsubscribe).toHaveBeenCalledWith('room-appeal-hub')
    expect(first.disconnect).toHaveBeenCalledTimes(1)
    expect(Pusher).toHaveBeenCalledTimes(2)
    expect(instances()[1].subscribe).toHaveBeenCalledWith('room-hen-ho-nhung-khong-yeu')
  })

  it('unmount runs the full teardown', () => {
    const { unmount } = renderRoom('appeal-hub')
    const [connection] = instances()

    unmount()

    expect(connection.channel.unbind_all).toHaveBeenCalledTimes(1)
    expect(connection.unsubscribe).toHaveBeenCalledWith('room-appeal-hub')
    expect(connection.disconnect).toHaveBeenCalledTimes(1)
  })

  it('a duplicate _id from the socket is shown once', () => {
    renderRoom('appeal-hub')
    const [connection] = instances()

    deliver(connection, 1)
    deliver(connection, 1)

    expect(screen.getByTestId('count').textContent).toBe('1')
  })

  it('loads room history through an abortable fetch', async () => {
    fetch.mockImplementation(async () => ({
      ok: true,
      status: 200,
      json: async () => [{ _id: 'h1', roomId: 'appeal-hub', text: 'old', senderName: 'A', role: 'member', createdAt: '2026-12-10T00:00:00.000Z' }],
    }))
    const { unmount } = renderRoom('appeal-hub')

    expect(await screen.findByText('1')).toBeTruthy()
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('/api/v2/rooms/appeal-hub/messages')
    unmount()
    expect(init.signal.aborted).toBe(true)
  })

  it('without Pusher keys it opens no socket and does not crash', () => {
    vi.stubEnv('VITE_PUSHER_KEY', '')
    expect(() => renderRoom('appeal-hub')).not.toThrow()
    expect(Pusher).not.toHaveBeenCalled()
  })
})
