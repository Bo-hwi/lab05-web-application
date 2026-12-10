// @vitest-environment jsdom

import { Profiler } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ThemeToggle } from '../src/components/ThemeToggle.jsx'
import { AppProvider } from '../src/context/AppProvider.jsx'
import { useAppDispatch, useAppState } from '../src/context/hooks.js'

function NextPageButton() {
  const { currentPage } = useAppState()
  const dispatch = useAppDispatch()
  return (
    <button type="button" onClick={() => dispatch({ type: 'SET_PAGE', payload: currentPage + 1 })}>
      Next page
    </button>
  )
}

afterEach(cleanup)

describe('ThemeToggle with split context (AC-09)', () => {
  it('does not re-render when the page changes', () => {
    const onRender = vi.fn()
    render(
      <AppProvider>
        <Profiler id="theme-toggle" onRender={onRender}>
          <ThemeToggle />
        </Profiler>
        <NextPageButton />
      </AppProvider>,
    )
    const rendersAfterMount = onRender.mock.calls.length

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))

    expect(onRender.mock.calls.length).toBe(rendersAfterMount)
  })

  it('re-renders and syncs <html data-theme> when the theme changes', () => {
    render(
      <AppProvider>
        <ThemeToggle />
      </AppProvider>,
    )
    const toggle = screen.getByRole('button', { name: 'Dark theme' })
    expect(document.documentElement.dataset.theme).toBe('dark')

    fireEvent.click(toggle)

    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
