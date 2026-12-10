import { withActivity } from '../agent/activityLog.js'
import { draftCommunityAppeal } from '../agent/draftAppealTool.js'
import { readOnlyTools } from '../agent/tools.js'
import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js'
import { AgentActivityPanel } from './AgentActivityPanel.jsx'
import { ConsentDialog } from './ConsentDialog.jsx'

// Module-level constant: a stable reference, so the registration effect runs once.
const agentTools = [...readOnlyTools, draftCommunityAppeal].map((tool) => withActivity(tool))
const toolNames = agentTools.map((tool) => tool.name)

function reportRegistrationError(name, err) {
  console.warn(`WebMCP tool "${name}" could not be registered:`, err)
}

// Exposes the app's evidence features to browser agents, shows their activity
// to the human user, and hosts the consent dialog.
export function AgentBridge() {
  useEvidenceMcp(agentTools, reportRegistrationError)
  return (
    <>
      <AgentActivityPanel toolNames={toolNames} />
      <ConsentDialog />
    </>
  )
}
