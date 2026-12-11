import { useEffect } from 'react'
import { useAppDispatch } from '../context/hooks.js'
import { CHAT_EVENT, channelFor } from '../data/rooms.js'
import { fetchRoomMessages } from '../lib/chatApi.js'
import { createPusherClient } from '../lib/realtime.js'

// One WebSocket per open room (slides 13 and 26).
// Dependencies are [roomId, dispatch] only: dispatch is stable, so new messages never
// reconnect the socket. Putting `messages` here is the slide 29 item 01 leak.
export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch()

  // External system 1: Pusher channel for live messages.
  useEffect(() => {
    const pusher = createPusherClient()
    if (!pusher) return undefined

    const channelName = channelFor(roomId)
    const channel = pusher.subscribe(channelName)
    channel.bind(CHAT_EVENT, (message) => dispatch({ type: 'APPEND_MESSAGE', payload: message }))

    // Mandatory teardown: no socket survives a room switch or unmount.
    return () => {
      channel.unbind_all()
      pusher.unsubscribe(channelName)
      pusher.disconnect()
    }
  }, [roomId, dispatch])

  // External system 2: the REST history for the room, abortable.
  useEffect(() => {
    const controller = new AbortController()
    fetchRoomMessages(roomId, controller.signal)
      .then((messages) => dispatch({ type: 'ROOM_HISTORY_LOADED', payload: { roomId, messages } }))
      .catch((err) => {
        if (err.name !== 'AbortError') console.warn(`Could not load history for ${roomId}:`, err.message)
      })
    return () => controller.abort()
  }, [roomId, dispatch])
}
