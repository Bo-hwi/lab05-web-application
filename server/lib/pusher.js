import Pusher from 'pusher'

// Server-side Pusher client. The secret stays here; the browser only gets key + cluster.
// Returns null when the variables are missing, so the API can run without broadcasting.
export function createPusherFromEnv(env = process.env) {
  const { PUSHER_APP_ID: appId, PUSHER_KEY: key, PUSHER_SECRET: secret, PUSHER_CLUSTER: cluster } = env
  if (!appId || !key || !secret || !cluster) {
    console.warn('Pusher is not configured: PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET and PUSHER_CLUSTER are required.')
    return null
  }
  return new Pusher({ appId, key, secret, cluster, useTLS: true })
}
