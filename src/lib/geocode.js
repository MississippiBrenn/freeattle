// Address lookup via OpenStreetMap's free Nominatim service.
// No API key required. Nominatim's usage policy asks for light, non-bulk use and
// max ~1 request/second — which fits a "look up the address when someone drops a
// pin" flow. See https://operations.osmfoundation.org/policies/nominatim/
//
// reverseGeocode(lat, lng)  -> { short, full }   (pin -> address)
// searchAddress(query)      -> [{ label, lat, lng }]  (address -> pin, optional)

const BASE = 'https://nominatim.openstreetmap.org'

// Build a concise, human-friendly street address from Nominatim's parts.
function shortAddress(data) {
  const a = data.address || {}
  const line1 = [a.house_number, a.road].filter(Boolean).join(' ')
  const area =
    a.neighbourhood || a.suburb || a.city_district || a.city || a.town || a.village
  const short = [line1, area].filter(Boolean).join(', ')
  return short || data.display_name || ''
}

export async function reverseGeocode(lat, lng, signal) {
  const url =
    `${BASE}/reverse?format=json&addressdetails=1&zoom=18` +
    `&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`
  const res = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Nominatim ${res.status}`)
  const data = await res.json()
  return { short: shortAddress(data), full: data.display_name || '' }
}

// Optional forward search — type an address, get candidate pins (biased to Seattle).
export async function searchAddress(query, signal) {
  const url =
    `${BASE}/search?format=json&addressdetails=1&limit=5&countrycodes=us` +
    `&viewbox=-122.65,47.95,-121.95,47.15&bounded=1` +
    `&q=${encodeURIComponent(query)}`
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Nominatim ${res.status}`)
  const data = await res.json()
  return data.map((d) => ({
    label: d.display_name,
    lat: Number(d.lat),
    lng: Number(d.lon),
  }))
}
