import { useEffect, useState } from 'react'
import Pusher from 'pusher-js'

const pusherKey = import.meta.env.VITE_PUSHER_KEY
const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER

export function usePusherRoom(roomName, eventName) {
  const [messages, setMessages] = useState([])
  const [connectionState, setConnectionState] = useState('initialized')

  useEffect(() => {
    if (!roomName || !pusherKey || !pusherCluster) {
      return undefined
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    })

    const channel = pusher.subscribe(roomName)

    const handleMessage = (message) => {
      setMessages((currentMessages) => [...currentMessages, message])
    }

    const handleConnectionStateChange = ({ current }) => {
      setConnectionState(current)
    }

    channel.bind(eventName, handleMessage)
    pusher.connection.bind('state_change', handleConnectionStateChange)

    return () => {
      channel.unbind(eventName, handleMessage)
      pusher.connection.unbind(
        'state_change',
        handleConnectionStateChange,
      )
      pusher.unsubscribe(roomName)
      pusher.disconnect()
    }
  }, [roomName, eventName])

  const isConfigured = Boolean(pusherKey && pusherCluster)
  const status = !roomName
    ? 'no-room'
    : !isConfigured
      ? 'unconfigured'
      : connectionState

  return { messages, status }
}