import { useMemo, useState } from 'react'
import MapView from './components/MapView'
import AuthButton from './components/AuthButton'
import CategoryFilter from './components/CategoryFilter'
import TimeControls from './components/TimeControls'
import AddSpotModal from './components/AddSpotModal'
import { useAuth } from './hooks/useAuth'
import { useSpots } from './hooks/useSpots'
import { useVotes } from './hooks/useVotes'
import { isActiveAt } from './lib/availability'
import { categoryOf, CATEGORIES } from './data/categories'
import { SEATTLE_CENTER } from './lib/seattle'

function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export default function App() {
  const { user, signIn, signOut, firebaseEnabled } = useAuth()
  const { spots, addSpot, updateSpot, deleteSpot } = useSpots()
  const { counts: voteCounts, myVotes, toggleVote } = useVotes(user)

  const [view, setView] = useState({ date: startOfToday(), allDay: false, hour: 15 })
  const [activeCats, setActiveCats] = useState(new Set(Object.keys(CATEGORIES)))
  const [placing, setPlacing] = useState(false)
  const [pendingLatLng, setPendingLatLng] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingSpot, setEditingSpot] = useState(null)
  const [myLocation, setMyLocation] = useState(null)
  const [flyTo, setFlyTo] = useState(null)

  // Spots that pass BOTH the category filter and the time/season filter.
  const visibleSpots = useMemo(
    () =>
      spots.filter(
        (s) => activeCats.has(categoryOf(s.subcategory).id) && isActiveAt(s, view),
      ),
    [spots, activeCats, view],
  )

  // Per-category counts for the current time window (ignoring which cats are toggled on).
  const counts = useMemo(() => {
    const c = {}
    for (const s of spots) {
      if (!isActiveAt(s, view)) continue
      const id = categoryOf(s.subcategory).id
      c[id] = (c[id] || 0) + 1
    }
    return c
  }, [spots, view])

  function toggleCat(id) {
    setActiveCats((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      // Never allow all-off (nothing to see) — re-enable if user turned off the last one.
      return next.size === 0 ? new Set(Object.keys(CATEGORIES)) : next
    })
  }

  function handleVote(spotId) {
    if (!user) {
      signIn()
      return
    }
    toggleVote(spotId)
  }

  function handlePick(latlng) {
    setPendingLatLng(latlng)
    setPlacing(false)
    setShowModal(true)
  }

  function startAdd() {
    setEditingSpot(null)
    setPendingLatLng(null)
    setPlacing(true)
  }

  function handleEdit(spot) {
    setEditingSpot(spot)
    setPendingLatLng([spot.lat, spot.lng])
    setShowModal(true)
  }

  function handleDelete(spot) {
    if (window.confirm(`Remove “${spot.name}”? This can't be undone.`)) {
      deleteSpot(spot.id, user)
    }
  }

  function closeModal() {
    setShowModal(false)
    setPendingLatLng(null)
    setEditingSpot(null)
  }

  function locateMe() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = [pos.coords.latitude, pos.coords.longitude]
        setMyLocation(loc)
        setFlyTo(loc)
        setTimeout(() => setFlyTo(null), 1000)
      },
      () => setFlyTo([...SEATTLE_CENTER]),
    )
  }

  return (
    <div className="app">
      <MapView
        spots={visibleSpots}
        placing={placing}
        onPick={handlePick}
        myLocation={myLocation}
        flyTo={flyTo}
        voteCounts={voteCounts}
        myVotes={myVotes}
        onToggleVote={handleVote}
        currentUid={user?.uid}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <header className="header">
        <div className="brand">
          <span className="logo">🌲 Freeattle</span>
          <span className="tag">free things to do around Seattle</span>
        </div>
        <div className="spacer" />
        <div className="auth">
          <AuthButton
            user={user}
            onSignIn={signIn}
            onSignOut={signOut}
            firebaseEnabled={firebaseEnabled}
          />
        </div>
      </header>

      {!placing && (
        <CategoryFilter active={activeCats} counts={counts} onToggle={toggleCat} />
      )}

      {placing && (
        <div className="placing-banner">
          📍 Tap the map where the spot is
          <button onClick={() => setPlacing(false)}>Cancel</button>
        </div>
      )}

      {visibleSpots.length === 0 && !placing && (
        <div className="empty-toast">
          Nothing free at this time — try “All day” or a different date/category.
        </div>
      )}

      <button className="locate" onClick={locateMe} title="Find my location">📍</button>
      <button className="fab" onClick={startAdd}>＋ Add a spot</button>

      <TimeControls view={view} onChange={setView} count={visibleSpots.length} />

      {showModal && (
        <AddSpotModal
          latlng={pendingLatLng}
          user={user}
          existingSpots={spots}
          editSpot={editingSpot}
          onSignIn={signIn}
          onSubmit={(spot) =>
            editingSpot ? updateSpot(editingSpot.id, spot, user) : addSpot(spot, user)
          }
          onClose={closeModal}
        />
      )}
    </div>
  )
}
