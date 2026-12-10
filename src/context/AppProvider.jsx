import { useEffect, useReducer } from 'react'
import { AppDispatchContext, AppStateContext, AppThemeContext } from './AppContexts.js'
import { appReducer, initialState } from './appReducer.js'

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // External system: the document element. Synced only when the theme changes.
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
  }, [state.theme])

  return (
    <AppDispatchContext.Provider value={dispatch}>
      <AppThemeContext.Provider value={state.theme}>
        <AppStateContext.Provider value={state}>{children}</AppStateContext.Provider>
      </AppThemeContext.Provider>
    </AppDispatchContext.Provider>
  )
}
