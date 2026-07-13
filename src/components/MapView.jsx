import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { SEATTLE_CENTER, DEFAULT_ZOOM, GREATER_SEATTLE_BOUNDS } from '../lib/seattle'
import { subcategory, colorFor, categoryOf } from '../data/categories'
import { availabilitySummary } from '../lib/availability'

// Build a teardrop pin with the subcategory emoji, colored by its category.
function pinIcon(sub, isCommunity) {
  const color = colorFor(sub)
  const emoji = subcategory(sub).emoji
  return L.divIcon({
    className: '',
    html: `<div class="marker-pin ${isCommunity ? 'community' : ''}" style="background:${color}"><span>${emoji}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32],
  })
}

const youAreHereIcon = L.divIcon({
  className: '',
  html: '<div class="you-are-here"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

// Handles map clicks while in "placing" mode and recenters when asked.
function MapBehavior({ placing, onPick, flyTo }) {
  const map = useMap()

  useMapEvents({
    click(e) {
      if (placing) onPick([e.latlng.lat, e.latlng.lng])
    },
  })

  useEffect(() => {
    if (flyTo) map.flyTo(flyTo, 15, { duration: 0.8 })
  }, [flyTo, map])

  useEffect(() => {
    const el = map.getContainer()
    el.style.cursor = placing ? 'crosshair' : ''
  }, [placing, map])

  return null
}

export default function MapView({
  spots,
  placing,
  onPick,
  myLocation,
  flyTo,
  voteCounts = {},
  myVotes,
  onToggleVote,
  currentUid,
  onEdit,
  onDelete,
}) {
  const bounds = useMemo(
    () => L.latLngBounds(GREATER_SEATTLE_BOUNDS[0], GREATER_SEATTLE_BOUNDS[1]),
    [],
  )

  return (
    <div className="map">
      <MapContainer
        center={SEATTLE_CENTER}
        zoom={DEFAULT_ZOOM}
        maxBounds={bounds.pad(0.15)}
        maxBoundsViscosity={0.7}
        minZoom={10}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBehavior placing={placing} onPick={onPick} flyTo={flyTo} />

        {myLocation && <Marker position={myLocation} icon={youAreHereIcon} />}

        {spots.map((spot) => {
          const cat = categoryOf(spot.subcategory)
          const sub = subcategory(spot.subcategory)
          return (
            <Marker
              key={spot.id}
              position={[spot.lat, spot.lng]}
              icon={pinIcon(spot.subcategory, spot.source === 'community')}
            >
              <Popup>
                <div className="popup">
                  <h3>{spot.name}</h3>
                  <div className="sub">
                    <span className="tag-badge" style={{ color: cat.color }}>
                      {sub.emoji} {sub.label}
                    </span>
                  </div>
                  {spot.address && <div className="popup-addr">📍 {spot.address}</div>}
                  {spot.description && <p>{spot.description}</p>}
                  <span className="avail">{availabilitySummary(spot)}</span>
                  <div className="popup-vote">
                    <button
                      type="button"
                      className={`upvote ${myVotes?.has(spot.id) ? 'voted' : ''}`}
                      onClick={() => onToggleVote(spot.id)}
                      title={myVotes?.has(spot.id) ? 'Remove your upvote' : 'Upvote this spot'}
                    >
                      ▲ <span className="v-count">{voteCounts[spot.id] || 0}</span>
                    </button>
                    <span className="v-label">
                      {(voteCounts[spot.id] || 0) === 1 ? 'upvote' : 'upvotes'}
                    </span>
                  </div>
                  {spot.source === 'community' && (
                    <div className="by">
                      👤 Added by <b>{spot.submittedBy?.name || 'a neighbor'}</b>
                    </div>
                  )}
                  {spot.source === 'community' &&
                    currentUid &&
                    spot.submittedBy?.uid === currentUid && (
                      <div className="owner-actions">
                        <button type="button" className="owner-btn" onClick={() => onEdit(spot)}>
                          ✎ Edit
                        </button>
                        <button
                          type="button"
                          className="owner-btn danger"
                          onClick={() => onDelete(spot)}
                        >
                          🗑 Remove
                        </button>
                      </div>
                    )}
                  <a
                    className="directions"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Get directions →
                  </a>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
