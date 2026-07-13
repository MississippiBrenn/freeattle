import { hourLabel } from '../lib/availability'

// Format a Date as a local yyyy-mm-dd string for <input type="date">.
function toInputDate(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fromInputDate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function addDays(base, n) {
  const d = new Date(base)
  d.setDate(d.getDate() + n)
  return d
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function prettyDate(d) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(d)
  target.setHours(0, 0, 0, 0)
  const diff = Math.round((target - today) / 86400000)
  if (diff === 0) return 'today'
  if (diff === 1) return 'tomorrow'
  if (diff === -1) return 'yesterday'
  return `${WEEKDAYS[d.getDay()]} ${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export default function TimeControls({ view, onChange, count }) {
  // Date range: one year back to one year forward from today (per the brief).
  const now = new Date()
  const minDate = toInputDate(addDays(now, -365))
  const maxDate = toInputDate(addDays(now, 365))

  const set = (patch) => onChange({ ...view, ...patch })

  return (
    <div className="timebar">
      <div className="headline">
        <span>
          Free <span className="hl-em">{prettyDate(view.date)}</span>
          {view.allDay ? ' — all day' : <> at <span className="hl-em">{hourLabel(view.hour)}</span></>}
        </span>
        <span className="count-pill">{count} spot{count === 1 ? '' : 's'}</span>
      </div>

      <div className="time-row">
        <input
          type="date"
          value={toInputDate(view.date)}
          min={minDate}
          max={maxDate}
          onChange={(e) => e.target.value && set({ date: fromInputDate(e.target.value) })}
        />
        <button
          className="mini-btn"
          onClick={() => {
            const t = new Date()
            t.setHours(0, 0, 0, 0)
            set({ date: t })
          }}
        >
          Today
        </button>

        <button
          className="toggle"
          onClick={() => set({ allDay: !view.allDay })}
          aria-pressed={view.allDay}
        >
          <span className={`switch ${view.allDay ? 'on' : ''}`} />
          All day
        </button>

        {!view.allDay && (
          <div className="slider-wrap">
            <input
              type="range"
              min="0"
              max="23"
              step="1"
              value={view.hour}
              onChange={(e) => set({ hour: Number(e.target.value) })}
            />
            <span className="hour">{hourLabel(view.hour)}</span>
          </div>
        )}
      </div>
    </div>
  )
}
