import { memo } from 'react'
import { useAppDispatch, useAppTheme } from '../context/hooks.js'

// Reads only the theme context and dispatch, and is memoised, so page and
// filter changes never re-render it (Sprint 1 Profiler check, AC-09).
export const ThemeToggle = memo(function ThemeToggle() {
  const theme = useAppTheme()
  const dispatch = useAppDispatch()

  return (
    <button
      type="button"
      className="control theme-toggle"
      aria-pressed={theme === 'dark'}
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      Dark theme
    </button>
  )
})
