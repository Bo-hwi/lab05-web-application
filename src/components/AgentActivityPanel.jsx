import { useSyncExternalStore } from 'react'
import { activityLog } from '../agent/activityLog.js'
import { getModelContext } from '../agent/modelContext.js'

const STATUS_TEXT = {
  started: 'started',
  succeeded: 'succeeded',
  canceled: 'canceled by you',
  failed: 'failed',
}

const timeFormat = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium' })

export function AgentActivityPanel({ log = activityLog, toolNames }) {
  const entries = useSyncExternalStore(log.subscribe, log.getSnapshot)
  const webMcpAvailable = getModelContext() !== null

  return (
    <section className="agent-panel" aria-labelledby="agent-panel-heading">
      <h2 id="agent-panel-heading" className="agent-panel-heading">
        Agent activity
      </h2>
      <p className="agent-panel-status">
        WebMCP in this browser: <strong>{webMcpAvailable ? 'available' : 'not available'}</strong>. Tools offered
        to agents: {toolNames.join(', ')}. Write actions always ask for your approval.
      </p>
      <ol className="agent-panel-list" aria-live="polite">
        {entries.length === 0 && <li className="agent-panel-empty">No agent activity yet.</li>}
        {entries.map((entry) => (
          <li key={entry.id} className={`agent-entry agent-entry--${entry.status}`}>
            <time dateTime={entry.at}>{timeFormat.format(new Date(entry.at))}</time> <code>{entry.tool}</code>{' '}
            {STATUS_TEXT[entry.status] ?? entry.status}
            {entry.detail && entry.status === 'failed' ? `: ${entry.detail}` : ''}
          </li>
        ))}
      </ol>
    </section>
  )
}
