import { useEffect } from 'react'
import { getModelContext } from '../agent/modelContext.js'

// Registers WebMCP tools for the lifetime of the component (slide 20 lifecycle contract).
// Fallback guard: without modelContext the app works normally and nothing is registered.
export function useEvidenceMcp(tools, onError) {
  useEffect(() => {
    const modelContext = getModelContext()
    if (!modelContext) return undefined

    // Decision C3: one AbortController unregisters every tool on cleanup.
    const controller = new AbortController()

    for (const tool of tools) {
      // registerTool returns a Promise from Chrome 151; older builds return undefined.
      Promise.resolve()
        .then(() => modelContext.registerTool(tool, { signal: controller.signal }))
        .catch((err) => onError?.(tool.name, err))
    }

    return () => {
      controller.abort()
      // Browsers from before Chrome 148 only understand unregisterTool.
      if (typeof modelContext.unregisterTool === 'function') {
        for (const tool of tools) {
          try {
            modelContext.unregisterTool(tool.name)
          } catch {
            // Already removed by the abort signal.
          }
        }
      }
    }
  }, [tools, onError])
}
