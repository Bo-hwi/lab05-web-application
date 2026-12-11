import Pusher from 'pusher-js'

// Public key and cluster only (slide 13): the secret never reaches the browser.
export function createPusherClient() {
  const key = import.meta.env.VITE_PUSHER_KEY
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER
  if (!key || !cluster) return null
  return new Pusher(key, { cluster })
}
