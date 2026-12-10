import { createContext } from 'react'

export const AppStateContext = createContext(null)
export const AppDispatchContext = createContext(null)
// Theme alone: consumers re-render only when the theme changes, never on page or filter changes.
export const AppThemeContext = createContext('dark')
