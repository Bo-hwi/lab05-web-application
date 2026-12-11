import { useEffect, useState } from 'react'
import { firebaseAuthApi } from '../lib/authApi.js'

// Subscribes to Firebase auth state for the component's lifetime (cleanup unsubscribes).
export function useAuth(authApi = firebaseAuthApi) {
  const [state, setState] = useState({ user: null, ready: false })

  useEffect(() => {
    const unsubscribe = authApi.onChange((user) => setState({ user, ready: true }))
    return unsubscribe
  }, [authApi])

  return {
    ...state,
    available: authApi.available,
    signIn: () => authApi.signIn(),
    signOut: () => authApi.signOut(),
  }
}
