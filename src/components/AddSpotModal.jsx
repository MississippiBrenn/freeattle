import { useEffect, useState } from 'react'
import { SUBCATEGORIES, subcategoriesByCategory, CATEGORIES, subcategory } from '../data/categories'
import { DEFAULT_SUMMER_SEASON, seasonLabel } from '../lib/availability'
import { isInGreaterSeattle } from '../lib/seattle'
import { reverseGeocode } from '../lib/geocode'
import { findDuplicates } from '../lib/dedupe'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Builds the availability object from the simple form choices.
function buildAvailability(f) {
  const openHour = Number(f.openHour)
  const closeHour = Number(f.closeHour)
  if (f.mode === 'event') {
    return { kind: 'event', date: f.eventDate, openHour, closeHour }
  }
  if (f.mode === 'series') {
    return {
      kind: 'series',
      daysOfWeek: [...f.daysOfWeek].sort((a, b) => a - b),
      startDate: f.seriesStart,
      endDate: f.seriesEnd,
      openHour,
      closeHour,
    }
  }
  if (f.mode === 'seasonal') {
    return { kind: 'seasonal', season: DEFAULT_SUMMER_SEASON, openHour, closeHour }
  }
  return { kind: 'always', openHour, closeHour }
}

export default function AddSpotModal({
  latlng,
  user,
  existingSpots = [],
  editSpot = null,
  onSignIn,
  onSubmit,
  onClose,
}) {
  const grouped = subcategoriesByCategory()
  const isEditing = Boolean(editSpot)
  const a = editSpot?.availability || {}

  const [subcat, setSubcat] = useState(editSpot?.subcategory || 'park')
  const [name, setName] = useState(editSpot?.name || '')
  const [description, setDescription] = useState(editSpot?.description || '')
  const [mode, setMode] = useState(a.kind || 'always') // always | seasonal | event | series
  const [openHour, setOpenHour] = useState(a.openHour ?? 9)
  const [closeHour, setCloseHour] = useState(a.closeHour ?? 20)
  const [eventDate, setEventDate] = useState(a.kind === 'event' ? a.date || '' : '')
  const [daysOfWeek, setDaysOfWeek] = useState(a.kind === 'series' ? a.daysOfWeek || [] : []) // 0=Sun..6=Sat
  const [seriesStart, setSeriesStart] = useState(a.kind === 'series' ? a.startDate || '' : '')
  const [seriesEnd, setSeriesEnd] = useState(a.kind === 'series' ? a.endDate || '' : '')
  const [address, setAddress] = useState(editSpot?.address || '')
  const [addrStatus, setAddrStatus] = useState('idle') // idle | loading | done | error
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [dupes, setDupes] = useState(null) // null = not checked; [] = checked, none

  // Look up the street address for the dropped pin (reverse geocoding).
  // When editing an existing spot we keep its saved address instead.
  useEffect(() => {
    if (!latlng || isEditing) return
    const controller = new AbortController()
    setAddrStatus('loading')
    reverseGeocode(latlng[0], latlng[1], controller.signal)
      .then(({ short }) => {
        setAddress(short)
        setAddrStatus('done')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setAddrStatus('error')
      })
    return () => controller.abort()
  }, [latlng])

  // When picking a seasonal subcategory (splash pad / wading pool), default to seasonal.
  function pickSubcat(id) {
    setSubcat(id)
    if (SUBCATEGORIES[id]?.seasonalDefault) setMode('seasonal')
    else if (id === 'event') setMode('event')
    else if (mode !== 'always') setMode('always')
  }

  async function handleSubmit(e, bypassDupCheck = false) {
    if (e) e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Please give the spot a name.')
    if (!latlng) return setError('Pick a location on the map first.')
    if (!isInGreaterSeattle(latlng[0], latlng[1]))
      return setError('Freeattle only covers the greater Seattle area — pick a spot inside the region.')
    if (mode === 'event' && !eventDate) return setError('Pick a date for this event.')
    if (mode === 'series') {
      if (daysOfWeek.length === 0) return setError('Pick at least one day of the week.')
      if (!seriesStart || !seriesEnd) return setError('Pick a start and end date for the series.')
      if (seriesEnd < seriesStart) return setError('The end date should be on or after the start date.')
    }
    if (Number(closeHour) <= Number(openHour) && mode !== 'always')
      return setError('Closing time should be after opening time.')

    // Is this already on the map? Warn before creating a duplicate (new spots only).
    if (!bypassDupCheck && !isEditing) {
      const matches = findDuplicates({ name, lat: latlng[0], lng: latlng[1] }, existingSpots)
      if (matches.length > 0) {
        setDupes(matches)
        return
      }
    }

    setSaving(true)
    try {
      await onSubmit({
        name,
        description,
        address: address.trim(),
        subcategory: subcat,
        lat: latlng[0],
        lng: latlng[1],
        availability: buildAvailability({
          subcat, mode, openHour, closeHour, eventDate, daysOfWeek, seriesStart, seriesEnd,
        }),
      })
      onClose()
    } catch (err) {
      console.error(err)
      setError('Something went wrong saving your spot. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{isEditing ? 'Edit your spot' : 'Add a free spot'}</h2>
        <p className="hint">
          {latlng
            ? `📍 ${latlng[0].toFixed(4)}, ${latlng[1].toFixed(4)} — nice pick!`
            : 'Location not set.'}
        </p>

        {!user ? (
          <div className="signin-cta">
            <p className="hint">Sign in so we can credit your recommendation.</p>
            <button className="btn google" onClick={onSignIn}>
              <span className="g">G</span> Sign in to add a spot
            </button>
            <div style={{ marginTop: 12 }}>
              <button className="mini-btn" onClick={onClose}>Cancel</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>What kind of spot?</label>
              <div className="subcat-grid">
                {Object.values(CATEGORIES).flatMap((cat) =>
                  grouped[cat.id].map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      className={`subcat-opt ${subcat === sub.id ? 'sel' : ''}`}
                      onClick={() => pickSubcat(sub.id)}
                    >
                      <span className="em">{sub.emoji}</span>
                      {sub.label}
                    </button>
                  )),
                )}
              </div>
            </div>

            <div className="field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (dupes) setDupes(null)
                }}
                placeholder="e.g. Cal Anderson Wading Pool"
                maxLength={80}
              />
            </div>

            <div className="field">
              <label htmlFor="addr">
                Address{' '}
                {addrStatus === 'loading' && <span className="addr-status">looking up…</span>}
                {addrStatus === 'error' && (
                  <span className="addr-status err">couldn’t auto-fill — type it in</span>
                )}
              </label>
              <input
                id="addr"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Filled in from your pin — edit if needed"
                maxLength={160}
              />
            </div>

            <div className="field">
              <label htmlFor="desc">Why is it great? (optional)</label>
              <textarea
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What makes this a fun free thing to do?"
                maxLength={280}
              />
            </div>

            <div className="field">
              <label>When is it available?</label>
              <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
                {[
                  ['always', 'Year-round'],
                  ['seasonal', 'Summer only'],
                  ['event', 'One-time event'],
                  ['series', 'Weekly series'],
                ].map(([val, label]) => (
                  <button
                    type="button"
                    key={val}
                    className={`subcat-opt ${mode === val ? 'sel' : ''}`}
                    style={{ flex: '1 0 44%' }}
                    onClick={() => setMode(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {mode === 'seasonal' && (
                <div className="seasonal-note">
                  🌞 Shows on the map only in summer ({seasonLabel(DEFAULT_SUMMER_SEASON)}) — perfect
                  for splash pads &amp; wading pools.
                </div>
              )}

              {mode === 'event' && (
                <div className="field" style={{ marginTop: 8 }}>
                  <label htmlFor="edate">Event date</label>
                  <input
                    id="edate"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
              )}

              {mode === 'series' && (
                <div style={{ marginTop: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6 }}>
                    Repeats on
                  </label>
                  <div className="dow-row">
                    {WEEKDAYS.map((d, i) => (
                      <button
                        type="button"
                        key={i}
                        className={`dow ${daysOfWeek.includes(i) ? 'sel' : ''}`}
                        onClick={() =>
                          setDaysOfWeek((prev) =>
                            prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
                          )
                        }
                        aria-pressed={daysOfWeek.includes(i)}
                      >
                        {d[0]}
                      </button>
                    ))}
                  </div>
                  <div className="row" style={{ marginTop: 8 }}>
                    <div style={{ flex: 1 }}>
                      <label htmlFor="sstart" style={{ fontSize: 12 }}>From</label>
                      <input
                        id="sstart"
                        type="date"
                        value={seriesStart}
                        onChange={(e) => setSeriesStart(e.target.value)}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label htmlFor="send" style={{ fontSize: 12 }}>Until</label>
                      <input
                        id="send"
                        type="date"
                        value={seriesEnd}
                        min={seriesStart || undefined}
                        onChange={(e) => setSeriesEnd(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="seasonal-note" style={{ marginTop: 8 }}>
                    🔁 Shows only on the chosen weekday(s) within this date range — e.g. Tuesdays
                    from Jul 6 to Aug 1.
                  </div>
                </div>
              )}

              <div className="row" style={{ marginTop: 8 }}>
                <div style={{ flex: 1 }}>
                  <label htmlFor="open" style={{ fontSize: 12 }}>Opens</label>
                  <select id="open" value={openHour} onChange={(e) => setOpenHour(e.target.value)}>
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>{h}:00</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label htmlFor="close" style={{ fontSize: 12 }}>Closes</label>
                  <select id="close" value={closeHour} onChange={(e) => setCloseHour(e.target.value)}>
                    {Array.from({ length: 25 }, (_, h) => (
                      <option key={h} value={h}>{h}:00</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {error && <p className="error-text">{error}</p>}

            {dupes && dupes.length > 0 && (
              <div className="dup-warning">
                <strong>⚠️ This might already be on the map</strong>
                <ul>
                  {dupes.slice(0, 3).map((m) => (
                    <li key={m.spot.id}>
                      {subcategory(m.spot.subcategory).emoji} <b>{m.spot.name}</b>
                      <span className="dup-dist"> · {m.distance} m away</span>
                    </li>
                  ))}
                </ul>
                <p className="dup-hint">
                  If yours is different, add it anyway. Otherwise, consider upvoting the existing
                  one instead.
                </p>
                <div className="modal-actions">
                  <button type="button" className="btn" onClick={() => setDupes(null)}>
                    Never mind
                  </button>
                  <button
                    type="button"
                    className="btn primary"
                    disabled={saving}
                    onClick={() => handleSubmit(null, true)}
                  >
                    {saving ? 'Saving…' : 'Add anyway'}
                  </button>
                </div>
              </div>
            )}

            {!(dupes && dupes.length > 0) && (
              <div className="modal-actions">
                <button type="button" className="btn" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn primary" disabled={saving}>
                  {saving
                    ? 'Saving…'
                    : isEditing
                      ? 'Save changes'
                      : `Add ${subcategory(subcat).emoji} spot`}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  )
}
