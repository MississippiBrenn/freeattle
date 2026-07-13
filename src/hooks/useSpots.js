// Spots hook — the single source of truth for what's on the map.
//
// Merges the curated SEED_SPOTS with community submissions. Submissions come from
// Firestore when Firebase is configured (shared across everyone, live-updating),
// or from localStorage in demo mode (this browser only). The `addSpot` function
// writes to whichever backend is active.

import { useEffect, useState, useCallback } from 'react'
import { SEED_SPOTS } from '../data/seedSpots'
import { db, firebaseEnabled } from '../firebase'

const LOCAL_SPOTS_KEY = 'freeattle:localSpots'

function readLocalSpots() {
  try {
    const raw = localStorage.getItem(LOCAL_SPOTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeLocalSpots(spots) {
  localStorage.setItem(LOCAL_SPOTS_KEY, JSON.stringify(spots))
}

export function useSpots() {
  const [submissions, setSubmissions] = useState(() =>
    firebaseEnabled ? [] : readLocalSpots(),
  )

  // Live subscription to Firestore submissions (when enabled).
  useEffect(() => {
    if (!firebaseEnabled) return
    let unsub = () => {}
    ;(async () => {
      const { collection, onSnapshot, query, orderBy } = await import('firebase/firestore')
      const q = query(collection(db, 'spots'), orderBy('createdAt', 'desc'))
      unsub = onSnapshot(
        q,
        (snap) => {
          setSubmissions(snap.docs.map((d) => ({ id: d.id, source: 'community', ...d.data() })))
        },
        (err) => console.error('Firestore subscription error:', err),
      )
    })()
    return () => unsub()
  }, [])

  const addSpot = useCallback(async (spot, user) => {
    const record = {
      name: spot.name.trim(),
      subcategory: spot.subcategory,
      lat: Number(spot.lat),
      lng: Number(spot.lng),
      address: (spot.address || '').trim(),
      description: (spot.description || '').trim(),
      availability: spot.availability,
      submittedBy: user ? { uid: user.uid, name: user.name } : null,
      createdAt: Date.now(),
      source: 'community',
    }

    if (!firebaseEnabled) {
      const withId = { ...record, id: `local-${record.createdAt}` }
      const next = [withId, ...readLocalSpots()]
      writeLocalSpots(next)
      setSubmissions(next)
      return withId
    }

    const { collection, addDoc, serverTimestamp } = await import('firebase/firestore')
    const ref = await addDoc(collection(db, 'spots'), {
      ...record,
      createdAt: serverTimestamp(),
    })
    return { ...record, id: ref.id }
  }, [])

  // Edit an existing community spot. Only the owner's own submissions are editable.
  const updateSpot = useCallback(async (id, patch, user) => {
    const fields = {
      name: patch.name.trim(),
      subcategory: patch.subcategory,
      lat: Number(patch.lat),
      lng: Number(patch.lng),
      address: (patch.address || '').trim(),
      description: (patch.description || '').trim(),
      availability: patch.availability,
    }

    if (!firebaseEnabled) {
      const next = readLocalSpots().map((s) =>
        s.id === id && (!s.submittedBy || s.submittedBy.uid === user?.uid)
          ? { ...s, ...fields }
          : s,
      )
      writeLocalSpots(next)
      setSubmissions(next)
      return
    }

    const { doc, updateDoc } = await import('firebase/firestore')
    // Re-stamp the owner so the security rule's uid check passes on update.
    await updateDoc(doc(db, 'spots', id), {
      ...fields,
      submittedBy: { uid: user.uid, name: user.name },
    })
  }, [])

  const deleteSpot = useCallback(async (id, user) => {
    if (!firebaseEnabled) {
      const next = readLocalSpots().filter(
        (s) => !(s.id === id && (!s.submittedBy || s.submittedBy.uid === user?.uid)),
      )
      writeLocalSpots(next)
      setSubmissions(next)
      return
    }
    const { doc, deleteDoc } = await import('firebase/firestore')
    await deleteDoc(doc(db, 'spots', id))
  }, [])

  // Seed spots are tagged as curated so the UI can distinguish them if it wants.
  const seeded = SEED_SPOTS.map((s) => ({ ...s, source: 'curated' }))
  const spots = [...seeded, ...submissions]

  return { spots, addSpot, updateSpot, deleteSpot, firebaseEnabled }
}
