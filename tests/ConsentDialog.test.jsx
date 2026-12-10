// @vitest-environment jsdom

import { act } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createConsentBroker } from '../src/agent/consentBroker.js'
import { ConsentDialog } from '../src/components/ConsentDialog.jsx'

afterEach(cleanup)

function openRequest(broker) {
  let result
  act(() => {
    result = broker.request({
      toolName: 'draftCommunityAppeal',
      reason: 'An AI agent wants to stage a community appeal draft.',
      payload: { reelId: 'abc', summary: 'Summary text for review' },
    })
  })
  return result
}

describe('ConsentDialog', () => {
  it('renders nothing while no request is pending', () => {
    const { container } = render(<ConsentDialog broker={createConsentBroker()} />)
    expect(container.querySelector('dialog')).toBeNull()
  })

  it('shows the tool, reason and exact payload, with focus on Deny', () => {
    const broker = createConsentBroker()
    render(<ConsentDialog broker={broker} />)
    openRequest(broker)

    const dialog = screen.getByRole('dialog', { name: 'Approve agent action?' })
    expect(dialog.hasAttribute('open')).toBe(true)
    expect(screen.getByText('draftCommunityAppeal')).toBeTruthy()
    expect(screen.getByText(/"summary": "Summary text for review"/)).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Deny' }))
  })

  it('Approve resolves true and closes the dialog', async () => {
    const broker = createConsentBroker()
    render(<ConsentDialog broker={broker} />)
    const result = openRequest(broker)

    fireEvent.click(screen.getByRole('button', { name: 'Approve' }))

    await expect(result).resolves.toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('Escape (cancel event) counts as Deny', async () => {
    const broker = createConsentBroker()
    render(<ConsentDialog broker={broker} />)
    const result = openRequest(broker)

    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))

    await expect(result).resolves.toBe(false)
  })
})
