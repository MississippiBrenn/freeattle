// Category + subcategory definitions for Freeattle.
// Each subcategory carries the emoji/icon and inherits its parent category's color.
// `seasonalDefault` marks types that are only active in summer (e.g. splash pads),
// which the Add-a-spot form uses to pre-fill sensible availability.

export const CATEGORIES = {
  parks: {
    id: 'parks',
    label: 'Parks & Play',
    color: '#16a34a', // green
    emoji: '🌳',
    blurb: 'Parks, playgrounds, playfields, trails & gardens',
  },
  water: {
    id: 'water',
    label: 'Water',
    color: '#0ea5e9', // sky blue
    emoji: '💧',
    blurb: 'Splash pads, beaches, wading pools & fountains',
  },
  activities: {
    id: 'activities',
    label: 'Activities',
    color: '#f59e0b', // amber
    emoji: '🎉',
    blurb: 'Free things to do — animals, art, libraries, events & more',
  },
}

export const SUBCATEGORIES = {
  // ---- Parks & Play ----
  park: { id: 'park', category: 'parks', label: 'Park', emoji: '🌳' },
  playground: { id: 'playground', category: 'parks', label: 'Playground', emoji: '🛝' },
  playfield: { id: 'playfield', category: 'parks', label: 'Playfield / Sports', emoji: '⚽' },
  trail: { id: 'trail', category: 'parks', label: 'Trail / Hike', emoji: '🥾' },
  garden: { id: 'garden', category: 'parks', label: 'Garden', emoji: '🌷' },
  viewpoint: { id: 'viewpoint', category: 'parks', label: 'Viewpoint', emoji: '🌆' },

  // ---- Water ----
  splashpad: {
    id: 'splashpad',
    category: 'water',
    label: 'Splash pad / Spray park',
    emoji: '💦',
    seasonalDefault: true,
  },
  wadingpool: {
    id: 'wadingpool',
    category: 'water',
    label: 'Wading pool',
    emoji: '🌊',
    seasonalDefault: true,
  },
  beach: { id: 'beach', category: 'water', label: 'Beach', emoji: '🏖️' },
  fountain: { id: 'fountain', category: 'water', label: 'Fountain', emoji: '⛲' },

  // ---- Activities ----
  animals: { id: 'animals', category: 'activities', label: 'Animals', emoji: '🐈' },
  art: { id: 'art', category: 'activities', label: 'Art & Museums', emoji: '🎨' },
  library: { id: 'library', category: 'activities', label: 'Library / Indoor', emoji: '📚' },
  market: { id: 'market', category: 'activities', label: 'Market', emoji: '🛍️' },
  landmark: { id: 'landmark', category: 'activities', label: 'Landmark', emoji: '🗺️' },
  event: { id: 'event', category: 'activities', label: 'Event (one-time)', emoji: '🎪' },
}

// Convenience helpers
export function subcategory(id) {
  return SUBCATEGORIES[id] || SUBCATEGORIES.park
}

export function categoryOf(subcategoryId) {
  const sub = SUBCATEGORIES[subcategoryId]
  return CATEGORIES[sub ? sub.category : 'parks']
}

export function colorFor(subcategoryId) {
  return categoryOf(subcategoryId).color
}

export function emojiFor(subcategoryId) {
  return subcategory(subcategoryId).emoji
}

// Subcategories grouped under their parent category, for building filter menus & forms.
export function subcategoriesByCategory() {
  const out = {}
  for (const cat of Object.keys(CATEGORIES)) out[cat] = []
  for (const sub of Object.values(SUBCATEGORIES)) out[sub.category].push(sub)
  return out
}
