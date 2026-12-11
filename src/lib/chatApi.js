import { API_BASE } from './api.js'

async function readJson(res) {
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ? `${body.error} (HTTP ${res.status})` : `Request failed with status ${res.status}`)
  return body
}

export async function fetchRoomMessages(roomId, signal) {
  return readJson(await fetch(`${API_BASE}/api/v2/rooms/${roomId}/messages`, { signal }))
}

export async function sendRoomMessage(roomId, text, idToken) {
  const res = await fetch(`${API_BASE}/api/v2/rooms/${roomId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
    body: JSON.stringify({ text }),
  })
  return readJson(res)
}
