import { readOnlyTools } from '../agent/tools.js'
import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js'

function reportRegistrationError(name, err) {
  console.warn(`WebMCP tool "${name}" could not be registered:`, err)
}

// Invisible: exposes the app's evidence features to browser agents.
export function AgentBridge() {
  useEvidenceMcp(readOnlyTools, reportRegistrationError)
  return null
}
