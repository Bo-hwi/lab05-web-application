const STORAGE_KEY = 'lab05.voterId'
let memoryVoterId = null

// Anonymous voter id (decision C2). Storage can be unavailable (private mode,
// blocked cookies), so fall back to an id that lives for this page load.
export function getVoterId() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) return stored
    const created = crypto.randomUUID()
    window.localStorage.setItem(STORAGE_KEY, created)
    return created
  } catch {
    memoryVoterId ??= crypto.randomUUID()
    return memoryVoterId
  }
}
