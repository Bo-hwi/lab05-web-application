// @vitest-environment jsdom

import { act } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { createActivityLog } from '../src/agent/activityLog.js'
import { AgentActivityPanel } from '../src/components/AgentActivityPanel.jsx'

afterEach(() => {
  cleanup()
  delete document.modelContext
})

const toolNames = ['queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal']

describe('AgentActivityPanel (dual interface)', () => {
  it('tells the user whether WebMCP is available and which tools are offered', () => {
    render(<AgentActivityPanel log={createActivityLog()} toolNames={toolNames} />)
    expect(screen.getByText('not available')).toBeTruthy()
    expect(screen.getByText(/queryEvidenceTelemetry, compareBanTimeline, draftCommunityAppeal/)).toBeTruthy()
    expect(screen.getByText('No agent activity yet.')).toBeTruthy()
  })

  it('reports availability when document.modelContext exists', () => {
    document.modelContext = { registerTool() {} }
    render(<AgentActivityPanel log={createActivityLog()} toolNames={toolNames} />)
    expect(screen.getByText('available')).toBeTruthy()
  })

  it('announces new tool calls in a polite live region', () => {
    const log = createActivityLog()
    render(<AgentActivityPanel log={log} toolNames={toolNames} />)
    const list = screen.getByRole('list')
    expect(list.getAttribute('aria-live')).toBe('polite')

    act(() => {
      log.record({ tool: 'draftCommunityAppeal', status: 'started' })
      log.record({ tool: 'draftCommunityAppeal', status: 'canceled', detail: 'Action canceled by user' })
    })

    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0].textContent).toMatch(/draftCommunityAppeal canceled by you/)
  })
})
