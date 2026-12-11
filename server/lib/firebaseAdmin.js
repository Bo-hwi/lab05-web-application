import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

// Decision C4: modular firebase-admin (no default `admin` namespace import).
// Decision C8: the service account comes from three variables in server/.env.
// Returns null when the variables are missing, so the API can start for local demos;
// guarded routes then answer 503.
export function createFirebaseTokenVerifier(env = process.env) {
  const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail } = env
  const privateKey = env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('Firebase Admin is not configured: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY are required.')
    return null
  }

  const app = getApps()[0] ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) })
  const auth = getAuth(app)
  return (idToken) => auth.verifyIdToken(idToken)
}
