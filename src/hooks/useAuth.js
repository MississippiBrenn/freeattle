// Authentication hook — real Google sign-in when Firebase is configured,
// otherwise a mocked local account so the app is fully usable in demo mode.

import { useEffect, useState, useCallback } from 'react'
import { auth, googleProvider, firebaseEnabled } from '../firebase'

const LOCAL_USER_KEY = 'freeattle:localUser'

function readLocalUser() {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function useAuth() {
  const [user, setUser] = useState(() => (firebaseEnabled ? null : readLocalUser()))
  const [loading, setLoading] = useState(firebaseEnabled)

  useEffect(() => {
    if (!firebaseEnabled) return
    let unsub = () => {}
    ;(async () => {
      const { onAuthStateChanged } = await import('firebase/auth')
      unsub = onAuthStateChanged(auth, (u) => {
        setUser(
          u
            ? { uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL }
            : null,
        )
        setLoading(false)
      })
    })()
    return () => unsub()
  }, [])

  const signIn = useCallback(async () => {
    if (!firebaseEnabled) {
      // Demo mode: fabricate a friendly local account.
      const demo = {
        uid: 'local-demo',
        name: 'Demo Explorer',
        email: 'demo@freeattle.local',
        photo: null,
        demo: true,
      }
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demo))
      setUser(demo)
      return
    }
    const { signInWithPopup } = await import('firebase/auth')
    await signInWithPopup(auth, googleProvider)
  }, [])

  const signOutUser = useCallback(async () => {
    if (!firebaseEnabled) {
      localStorage.removeItem(LOCAL_USER_KEY)
      setUser(null)
      return
    }
    const { signOut } = await import('firebase/auth')
    await signOut(auth)
  }, [])

  return { user, loading, signIn, signOut: signOutUser, firebaseEnabled }
}
