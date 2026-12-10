import { API_BASE } from '../lib/api.js'

// Decision C8: explicit helpers replace the undefined api.post / fetchTelemetry of the slides.
async function readJson(res) {
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(body.error ? `${body.error} (HTTP ${res.status})` : `Request failed with status ${res.status}`)
  }
  return body
}

export async function getJson(path, signal) {
  const res = await fetch(`${API_BASE}${path}`, { signal })
  return readJson(res)
}

export async function postJson(path, payload, signal) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  })
  return readJson(res)
}
