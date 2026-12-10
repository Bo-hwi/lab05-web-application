import { describe, expect, it } from 'vitest'
import { createConsentBroker } from '../src/agent/consentBroker.js'

describe('createConsentBroker', () => {
  it('exposes the pending request and resolves on approve', async () => {
    const broker = createConsentBroker()
    const result = broker.request({ toolName: 't' })

    expect(broker.getSnapshot()).toEqual({ toolName: 't' })
    broker.approve()

    await expect(result).resolves.toBe(true)
    expect(broker.getSnapshot()).toBeNull()
  })

  it('resolves false on deny', async () => {
    const broker = createConsentBroker()
    const result = broker.request({ toolName: 't' })
    broker.deny()
    await expect(result).resolves.toBe(false)
  })

  it('denies when the agent aborts the tool call', async () => {
    const broker = createConsentBroker()
    const controller = new AbortController()
    const result = broker.request({ toolName: 't' }, controller.signal)

    controller.abort()

    await expect(result).resolves.toBe(false)
    expect(broker.getSnapshot()).toBeNull()
  })

  it('denies an older request when a newer one arrives', async () => {
    const broker = createConsentBroker()
    const first = broker.request({ toolName: 'first' })
    broker.request({ toolName: 'second' })

    await expect(first).resolves.toBe(false)
    expect(broker.getSnapshot().toolName).toBe('second')
  })

  it('notifies subscribers', () => {
    const broker = createConsentBroker()
    let calls = 0
    const unsubscribe = broker.subscribe(() => {
      calls += 1
    })
    broker.request({ toolName: 't' })
    broker.deny()
    unsubscribe()
    broker.request({ toolName: 't' })
    expect(calls).toBe(2)
  })
})
