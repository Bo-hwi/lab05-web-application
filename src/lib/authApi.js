import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from './firebase.js'

// Thin adapter so components and tests depend on three functions, not on Firebase.
export const firebaseAuthApi = {
  available: Boolean(auth),
  onChange(callback) {
    if (!auth) {
      callback(null)
      return () => {}
    }
    return onAuthStateChanged(auth, callback)
  },
  signIn() {
    if (!auth) return Promise.reject(new Error('Sign-in is not configured'))
    return signInWithPopup(auth, googleProvider)
  },
  signOut() {
    return auth ? signOut(auth) : Promise.resolve()
  },
}
