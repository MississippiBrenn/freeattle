// Upvotes hook. Votes live in a top-level `votes` collection keyed by
// `${spotId}__${uid}`, so a single model covers BOTH curated seed spots and
// community submissions (seed spots have stable ids but no Firestore doc).
// One vote per user per spot; clicking again removes it. Falls back to
// localStorage in demo mode.

import { useEffect, useMemo, useState, useCallback } from 'react'
import { db, firebaseEnabled } from '../firebase'

const LOCAL_VOTES_KEY = 'freeattle:localVotes'

function readLocalVotes() {
  try {
    const raw = localStorage.getItem(LOCAL_VOTES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const voteId = (spotId, uid) => `${spotId}__${uid}`

export function useVotes(user) {
  const [rawVotes, setRawVotes] = useState(() => (firebaseEnabled ? [] : readLocalVotes()))

  useEffect(() => {
    if (!firebaseEnabled) return
    let unsub = () => {}
    ;(async () => {
      const { collection, onSnapshot } = await import('firebase/firestore')
      unsub = onSnapshot(
        collection(db, 'votes'),
        (snap) => setRawVotes(snap.docs.map((d) => d.data())),
        (err) => console.error('votes subscription error:', err),
      )
    })()
    return () => unsub()
  }, [])

  // Aggregate counts per spot, and the set of spots the current user has voted for.
  const counts = useMemo(() => {
    const c = {}
    for (const v of rawVotes) c[v.spotId] = (c[v.spotId] || 0) + 1
    return c
  }, [rawVotes])

  const myVotes = useMemo(() => {
    if (!user) return new Set()
    return new Set(rawVotes.filter((v) => v.uid === user.uid).map((v) => v.spotId))
  }, [rawVotes, user])

  const toggleVote = useCallback(
    async (spotId) => {
      if (!user) return false // caller should prompt sign-in
      const has = rawVotes.some((v) => v.spotId === spotId && v.uid === user.uid)

      if (!firebaseEnabled) {
        const next = has
          ? rawVotes.filter((v) => !(v.spotId === spotId && v.uid === user.uid))
          : [...rawVotes, { spotId, uid: user.uid }]
        localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify(next))
        setRawVotes(next)
        return true
      }

      const { doc, setDoc, deleteDoc } = await import('firebase/firestore')
      const ref = doc(db, 'votes', voteId(spotId, user.uid))
      if (has) await deleteDoc(ref)
      else await setDoc(ref, { spotId, uid: user.uid })
      return true
    },
    [rawVotes, user],
  )

  return { counts, myVotes, toggleVote }
}
