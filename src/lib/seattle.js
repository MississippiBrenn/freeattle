// Greater Seattle geography — used to center/bound the map and to validate submissions.

// Downtown-ish center of Seattle.
export const SEATTLE_CENTER = [47.6062, -122.3321]

export const DEFAULT_ZOOM = 12

// Bounding box for the "greater Seattle area" — roughly from Everett down to Tacoma,
// and from the Sound east past Bellevue/Redmond. Submissions must fall inside this.
// [southWest, northEast] as [lat, lng].
export const GREATER_SEATTLE_BOUNDS = [
  [47.15, -122.65], // south-west  (~Tacoma / west Sound)
  [47.95, -121.95], // north-east  (~Everett / east of Redmond)
]

export function isInGreaterSeattle(lat, lng) {
  const [[swLat, swLng], [neLat, neLng]] = GREATER_SEATTLE_BOUNDS
  return lat >= swLat && lat <= neLat && lng >= swLng && lng <= neLng
}
