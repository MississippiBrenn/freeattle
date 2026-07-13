// Firebase initialization.
//
// If the VITE_FIREBASE_* env vars are present, we initialize a real Firebase app
// (Google auth + Firestore). If they're missing, `firebaseEnabled` is false and the
// rest of the app transparently falls back to LOCAL DEMO MODE (mock auth +
// localStorage). This means the app runs immediately after `npm install`, and
// upgrades to real cloud sync the moment you paste your config into `.env.local`.

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseEnabled = Boolean(config.apiKey && config.projectId && config.appId)

let auth = null
let db = null
let googleProvider = null

if (firebaseEnabled) {
  const app = initializeApp(config)
  auth = getAuth(app)
  db = getFirestore(app)
  googleProvider = new GoogleAuthProvider()
} else {
  // eslint-disable-next-line no-console
  console.info(
    '%cFreeattle is running in LOCAL DEMO MODE.',
    'color:#0ea5e9;font-weight:bold',
    '\nAdd your Firebase config to .env.local to enable real Google sign-in and shared cloud data.',
  )
}

export { auth, db, googleProvider }
