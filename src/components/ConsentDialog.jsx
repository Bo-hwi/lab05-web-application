import { useEffect, useRef, useSyncExternalStore } from 'react'
import { consentBroker } from '../agent/consentBroker.js'

export function ConsentDialog({ broker = consentBroker }) {
  const request = useSyncExternalStore(broker.subscribe, broker.getSnapshot)
  const dialogRef = useRef(null)
  const denyRef = useRef(null)

  // External system: the native <dialog> top layer. Open it modally while a request is pending.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!request || !dialog) return undefined
    if (typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal()
    } else {
      dialog.setAttribute('open', '')
    }
    // Initial focus on the safe choice, after the dialog is open.
    denyRef.current?.focus()
    return () => {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close()
      dialog.removeAttribute('open')
    }
  }, [request])

  if (!request) return null

  return (
    <dialog
      ref={dialogRef}
      className="consent-dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-reason"
      // Escape fires "cancel": treat it as Deny.
      onCancel={(event) => {
        event.preventDefault()
        broker.deny()
      }}
    >
      <h2 id="consent-title">Approve agent action?</h2>
      <p id="consent-reason">{request.reason}</p>
      <p className="consent-tool">
        Tool: <code>{request.toolName}</code>
      </p>
      <p className="consent-label">Data that will be sent:</p>
      <pre className="consent-payload">{JSON.stringify(request.payload, null, 2)}</pre>
      <div className="consent-actions">
        <button ref={denyRef} type="button" className="control" onClick={() => broker.deny()}>
          Deny
        </button>
        <button type="button" className="control consent-approve" onClick={() => broker.approve()}>
          Approve
        </button>
      </div>
    </dialog>
  )
}
