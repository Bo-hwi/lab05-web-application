// Records every agent tool call so the human sees what the agent did (dual interface).
const MAX_ENTRIES = 20

export function createActivityLog() {
  let entries = []
  let nextId = 1
  const listeners = new Set()

  return {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot() {
      return entries
    },
    record({ tool, status, detail = '' }) {
      const entry = { id: nextId, tool, status, detail, at: new Date().toISOString() }
      nextId += 1
      entries = [entry, ...entries].slice(0, MAX_ENTRIES)
      for (const listener of listeners) listener()
      return entry
    },
  }
}

export const activityLog = createActivityLog()

// Wraps a tool so each call is logged as started, then succeeded, canceled or failed.
export function withActivity(tool, log = activityLog) {
  return {
    ...tool,
    async execute(input, context) {
      log.record({ tool: tool.name, status: 'started' })
      try {
        const result = await tool.execute(input, context)
        log.record({ tool: tool.name, status: 'succeeded' })
        return result
      } catch (err) {
        const canceled = err?.message === 'Action canceled by user' || err?.name === 'AbortError'
        log.record({ tool: tool.name, status: canceled ? 'canceled' : 'failed', detail: err?.message ?? '' })
        throw err
      }
    },
  }
}
