import { draftCommunityAppeal } from '../agent/draftAppealTool.js'
import { readOnlyTools } from '../agent/tools.js'
import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js'
import { ConsentDialog } from './ConsentDialog.jsx'

const agentTools = [...readOnlyTools, draftCommunityAppeal]

function reportRegistrationError(name, err) {
  console.warn(`WebMCP tool "${name}" could not be registered:`, err)
}

// Exposes the app's evidence features to browser agents and hosts the consent dialog.
export function AgentBridge() {
  useEvidenceMcp(agentTools, reportRegistrationError)
  return <ConsentDialog />
}
