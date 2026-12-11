import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

// Firebase v10+ modular SDK (slide 26): tree-shakable imports, no firebase.auth() namespace.
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)

// Without config the archive still works; chat is read-only until sign-in is configured.
export const auth = isFirebaseConfigured ? getAuth(initializeApp(config)) : null
export const googleProvider = isFirebaseConfigured ? new GoogleAuthProvider() : null
