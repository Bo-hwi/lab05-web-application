// Bridges a running WebMCP tool (outside React) and the in-page consent dialog.
// At most one request is pending; the dialog subscribes with useSyncExternalStore.
export function createConsentBroker() {
  let pending = null
  const listeners = new Set()

  function emit() {
    for (const listener of listeners) listener()
  }

  function settle(approved) {
    if (!pending) return
    const { resolve } = pending
    pending = null
    emit()
    resolve(approved)
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot() {
      return pending?.request ?? null
    },
    // Resolves true on Approve, false on Deny, Escape, a newer request or an aborted tool call.
    request(details, signal) {
      if (signal?.aborted) return Promise.resolve(false)
      settle(false)
      return new Promise((resolve) => {
        pending = { request: details, resolve }
        signal?.addEventListener('abort', () => settle(false), { once: true })
        emit()
      })
    },
    approve() {
      settle(true)
    },
    deny() {
      settle(false)
    },
  }
}

export const consentBroker = createConsentBroker()
