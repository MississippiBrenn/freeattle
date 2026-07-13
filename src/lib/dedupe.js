// Duplicate detection for new submissions — "is this already on the map?"
// Flags an existing spot as a likely duplicate when it's physically close AND has
// a similar name, or when it's essentially the same point (very close regardless of name).

const R = 6371000 // Earth radius in metres

export function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

function normalize(name) {
  return (name || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(the|a|an|park|at|of|and)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Token Jaccard similarity of two names, 0..1.
function nameSimilarity(a, b) {
  const na = normalize(a)
  const nb = normalize(b)
  if (!na || !nb) return 0
  if (na === nb) return 1
  if (na.includes(nb) || nb.includes(na)) return 0.9
  const sa = new Set(na.split(' '))
  const sb = new Set(nb.split(' '))
  const inter = [...sa].filter((t) => sb.has(t)).length
  const union = new Set([...sa, ...sb]).size
  return union ? inter / union : 0
}

// Return existing spots that look like duplicates of `candidate`, closest first.
export function findDuplicates(candidate, spots, { nearMeters = 150, sameSpotMeters = 40 } = {}) {
  const matches = []
  for (const s of spots) {
    const dist = haversineMeters(candidate.lat, candidate.lng, s.lat, s.lng)
    if (dist > nearMeters) continue
    const sim = nameSimilarity(candidate.name, s.name)
    if (dist <= sameSpotMeters || sim >= 0.5) {
      matches.push({ spot: s, distance: Math.round(dist), similarity: sim })
    }
  }
  return matches.sort((a, b) => a.distance - b.distance)
}
