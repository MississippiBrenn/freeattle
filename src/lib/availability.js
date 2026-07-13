// Availability logic for Freeattle.
//
// Every spot has an `availability` object describing WHEN it is worth visiting.
// The time controls let the user pick a date (today ± 1 year) and either a specific
// hour or "all day". We then show only the spots active at that moment — so summer
// splash pads disappear in winter, and a one-time event only appears on its date.
//
// availability = {
//   kind: 'always' | 'seasonal' | 'event',
//   openHour: 6, closeHour: 22,           // daily hours, 0..24 (closeHour exclusive)
//   season: { startMonth, startDay, endMonth, endDay },  // only for kind:'seasonal'
//   date: 'YYYY-MM-DD',                    // only for kind:'event'
// }

// Seattle Parks typically open spray parks / wading pools from late June through
// Labor Day. We use a friendly early-June to mid-September default.
export const DEFAULT_SUMMER_SEASON = {
  startMonth: 6,
  startDay: 1,
  endMonth: 9,
  endDay: 15,
}

// Cumulative days before the start of each month (non-leap). Index 1 == January.
const DAYS_BEFORE_MONTH = [0, 0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]

// Ordinal 1..365 for a (month, day) pair. Leap day is irrelevant for season windows.
function ordinal(month, day) {
  return DAYS_BEFORE_MONTH[month] + day
}

function dateOrdinal(date) {
  return ordinal(date.getMonth() + 1, date.getDate())
}

// Is `date` inside a season window? Handles windows that wrap the new year
// (e.g. a winter season Nov–Feb), though most Seattle seasons don't.
export function inSeason(date, season) {
  if (!season) return true
  const d = dateOrdinal(date)
  const start = ordinal(season.startMonth, season.startDay)
  const end = ordinal(season.endMonth, season.endDay)
  if (start <= end) {
    return d >= start && d <= end
  }
  // Wrapping window (start later in year than end).
  return d >= start || d <= end
}

function sameCalendarDay(isoDate, date) {
  if (!isoDate) return false
  const [y, m, d] = isoDate.split('-').map(Number)
  return (
    date.getFullYear() === y &&
    date.getMonth() + 1 === m &&
    date.getDate() === d
  )
}

// Comparable yyyymmdd integer for date-only comparisons.
function ymd(date) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}
function ymdFromISO(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  return y * 10000 + m * 100 + d
}

// Is the spot available on the given calendar date (ignoring time of day)?
export function isActiveOnDate(spot, date) {
  const a = spot.availability || { kind: 'always' }
  switch (a.kind) {
    case 'always':
      return true
    case 'seasonal':
      return inSeason(date, a.season || DEFAULT_SUMMER_SEASON)
    case 'event':
      return sameCalendarDay(a.date, date)
    case 'series': {
      // Recurring on specific weekdays within a date range, e.g. Tuesdays Jul 6–Aug 1.
      const days = a.daysOfWeek || []
      if (!days.includes(date.getDay())) return false
      const d = ymd(date)
      const start = ymdFromISO(a.startDate)
      const end = ymdFromISO(a.endDate)
      if (start != null && d < start) return false
      if (end != null && d > end) return false
      return true
    }
    default:
      return true
  }
}

// Is the spot open at a specific hour (0..23)?
export function isOpenAtHour(spot, hour) {
  const a = spot.availability || {}
  const open = a.openHour ?? 0
  const close = a.closeHour ?? 24
  if (close > open) return hour >= open && hour < close
  // Overnight window (close hour past midnight), e.g. open 20 close 2.
  return hour >= open || hour < close
}

// The main predicate the map uses.
// view = { date: Date, allDay: boolean, hour: number }
export function isActiveAt(spot, view) {
  if (!isActiveOnDate(spot, view.date)) return false
  if (view.allDay) return true
  return isOpenAtHour(spot, view.hour)
}

// ---- Human-readable formatting for popups & lists ----

export function hourLabel(h) {
  const hr = ((h % 24) + 24) % 24
  if (hr === 0) return '12am'
  if (hr === 12) return '12pm'
  if (hr < 12) return `${hr}am`
  return `${hr - 12}pm`
}

const MONTHS = [
  '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export function seasonLabel(season) {
  const s = season || DEFAULT_SUMMER_SEASON
  return `${MONTHS[s.startMonth]} ${s.startDay} – ${MONTHS[s.endMonth]} ${s.endDay}`
}

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// [2] -> "Tuesdays" ; [2,4] -> "Tue & Thu" ; [1,2,3,4,5] -> "Mon–Fri"
export function weekdaysLabel(days = []) {
  const d = [...days].sort((a, b) => a - b)
  if (d.length === 0) return 'Weekly'
  if (d.length === 1) return `${WEEKDAYS_FULL[d[0]]}s`
  // Contiguous run? e.g. Mon–Fri.
  const contiguous = d.every((v, i) => i === 0 || v === d[i - 1] + 1)
  if (contiguous && d.length > 2) return `${WEEKDAYS_SHORT[d[0]]}–${WEEKDAYS_SHORT[d[d.length - 1]]}`
  return d.map((n) => WEEKDAYS_SHORT[n]).join(' & ')
}

function isoLabel(iso) {
  if (!iso) return ''
  const [y, m, dd] = iso.split('-').map(Number)
  return `${MONTHS[m]} ${dd}${y ? `, ${y}` : ''}`
}

// e.g. "Open daily 6am–10pm" / "Summer only (Jun 1 – Sep 15), 10am–8pm"
export function availabilitySummary(spot) {
  const a = spot.availability || { kind: 'always' }
  const hours =
    a.openHour === 0 && (a.closeHour === 24 || a.closeHour == null)
      ? 'all day'
      : `${hourLabel(a.openHour ?? 0)}–${hourLabel(a.closeHour ?? 24)}`

  switch (a.kind) {
    case 'seasonal':
      return `Summer only (${seasonLabel(a.season)}) · ${hours}`
    case 'event': {
      const [y, m, d] = (a.date || '').split('-').map(Number)
      const when = a.date ? `${MONTHS[m]} ${d}, ${y}` : 'one-time event'
      return `Event · ${when} · ${hours}`
    }
    case 'series': {
      const range =
        a.startDate || a.endDate
          ? ` (${isoLabel(a.startDate)} – ${isoLabel(a.endDate)})`
          : ''
      return `${weekdaysLabel(a.daysOfWeek)}${range} · ${hours}`
    }
    default:
      return hours === 'all day' ? 'Open all day, year-round' : `Open daily · ${hours}`
  }
}
