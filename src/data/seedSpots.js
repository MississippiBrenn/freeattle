// Curated, real free spots around Seattle. These ship with the app so the map is
// useful from the first load, before anyone submits anything. User submissions
// (from Firestore or localStorage) are merged on top of these at runtime.
//
// Coordinates are approximate but placed at the real locations. `availability`
// follows the model in lib/availability.js.
//
// Splash pads & wading pools use kind:'seasonal' so they vanish outside summer —
// exactly the behavior in the brief ("in summer you'd see splash pads, not in winter").

import { DEFAULT_SUMMER_SEASON } from '../lib/availability'

const allDay = { kind: 'always', openHour: 0, closeHour: 24 }
const parkHours = { kind: 'always', openHour: 6, closeHour: 22 } // Seattle parks: 6am–10pm
const summer = (openHour = 11, closeHour = 20) => ({
  kind: 'seasonal',
  season: DEFAULT_SUMMER_SEASON,
  openHour,
  closeHour,
})

export const SEED_SPOTS = [
  // ---------- Parks & Play ----------
  {
    id: 'seed-discovery-park',
    name: 'Discovery Park',
    subcategory: 'trail',
    lat: 47.658, lng: -122.4058,
    description: "Seattle's largest park — 500+ acres of forest, meadows, beach and the Loop Trail with views of the Sound and Olympics.",
    availability: parkHours,
  },
  {
    id: 'seed-green-lake-park',
    name: 'Green Lake Park',
    subcategory: 'park',
    lat: 47.6806, lng: -122.3287,
    description: 'A 2.8-mile loop path around the lake, plus playfields, a playground and open lawns. Always busy, always free.',
    availability: parkHours,
  },
  {
    id: 'seed-gas-works-park',
    name: 'Gas Works Park',
    subcategory: 'park',
    lat: 47.6456, lng: -122.3344,
    description: 'Grassy kite hill with the best downtown skyline view, built around old gasification plant ruins on Lake Union.',
    availability: parkHours,
  },
  {
    id: 'seed-volunteer-park',
    name: 'Volunteer Park',
    subcategory: 'park',
    lat: 47.6301, lng: -122.3157,
    description: 'Capitol Hill landmark park with the free water tower observation deck, lily ponds and wide lawns.',
    availability: parkHours,
  },
  {
    id: 'seed-magnuson-park',
    name: 'Magnuson Park',
    subcategory: 'playfield',
    lat: 47.6812, lng: -122.256,
    description: 'Huge lakefront park with sports fields, an off-leash area, wetlands trails and the "Fin Project" sculpture.',
    availability: parkHours,
  },
  {
    id: 'seed-seward-park',
    name: 'Seward Park',
    subcategory: 'trail',
    lat: 47.551, lng: -122.258,
    description: 'Old-growth forest peninsula on Lake Washington with a flat 2.4-mile shoreline loop.',
    availability: parkHours,
  },
  {
    id: 'seed-kerry-park',
    name: 'Kerry Park',
    subcategory: 'viewpoint',
    lat: 47.6295, lng: -122.3599,
    description: 'The postcard Seattle view — Space Needle, downtown and Mt. Rainier on a clear day. Tiny park, huge payoff.',
    availability: allDay,
  },
  {
    id: 'seed-cal-anderson-play',
    name: 'Cal Anderson Park',
    subcategory: 'playground',
    lat: 47.6175, lng: -122.3197,
    description: 'Capitol Hill hub with a playground, reflecting pool/fountain, ballfield and lots of people-watching.',
    availability: parkHours,
  },
  {
    id: 'seed-washington-park-arboretum',
    name: 'Washington Park Arboretum',
    subcategory: 'garden',
    lat: 47.6395, lng: -122.2955,
    description: '230 acres of trees and gardens with walking trails; the Japanese Garden has a fee but the arboretum grounds are free.',
    availability: { kind: 'always', openHour: 7, closeHour: 20 },
  },

  // ---------- Water ----------
  {
    id: 'seed-alki-beach',
    name: 'Alki Beach Park',
    subcategory: 'beach',
    lat: 47.5812, lng: -122.411,
    description: 'West Seattle sand-and-sunset beach with a long promenade and skyline views. Open year-round.',
    availability: { kind: 'always', openHour: 4, closeHour: 23 },
  },
  {
    id: 'seed-golden-gardens',
    name: 'Golden Gardens Park',
    subcategory: 'beach',
    lat: 47.6899, lng: -122.403,
    description: 'Ballard beach with fire pits, sand, wetlands and Olympic Mountain sunsets.',
    availability: { kind: 'always', openHour: 4, closeHour: 23 },
  },
  {
    id: 'seed-matthews-beach',
    name: 'Matthews Beach Park',
    subcategory: 'beach',
    lat: 47.696, lng: -122.273,
    description: "Seattle's largest freshwater bathing beach on Lake Washington; lifeguards in summer, Burke-Gilman Trail alongside.",
    availability: parkHours,
  },
  {
    id: 'seed-ballard-commons-spray',
    name: 'Ballard Commons Spray Park',
    subcategory: 'splashpad',
    lat: 47.6685, lng: -122.383,
    description: 'Free summer spray park in the middle of Ballard — a favorite kid cool-down. Runs in warm months only.',
    availability: summer(11, 20),
  },
  {
    id: 'seed-highland-park-spray',
    name: 'Highland Park Spray Park',
    subcategory: 'splashpad',
    lat: 47.53, lng: -122.345,
    description: 'West Seattle neighborhood spray park, open daily in summer.',
    availability: summer(11, 20),
  },
  {
    id: 'seed-cal-anderson-wading',
    name: 'Cal Anderson Wading Pool',
    subcategory: 'wadingpool',
    lat: 47.6178, lng: -122.3195,
    description: 'Shallow wading pool that runs on warm summer days in Cal Anderson Park.',
    availability: summer(11, 19),
  },
  {
    id: 'seed-volunteer-park-wading',
    name: 'Volunteer Park Wading Pool',
    subcategory: 'wadingpool',
    lat: 47.6297, lng: -122.3145,
    description: 'Classic summer wading pool near the Volunteer Park water tower.',
    availability: summer(11, 19),
  },
  {
    id: 'seed-international-fountain',
    name: 'International Fountain',
    subcategory: 'fountain',
    lat: 47.6216, lng: -122.3499,
    description: 'The giant musical fountain at Seattle Center — kids dash in and out all summer; runs spring through fall.',
    availability: {
      kind: 'seasonal',
      season: { startMonth: 4, startDay: 1, endMonth: 10, endDay: 15 },
      openHour: 10, closeHour: 20,
    },
  },

  // ---------- Activities ----------
  {
    id: 'seed-twice-sold-tales',
    name: 'Twice Sold Tales (bookstore cats)',
    subcategory: 'animals',
    lat: 47.6205, lng: -122.322,
    description: 'Beloved Capitol Hill used bookstore famous for its resident cats. Free to browse and say hi to the cats.',
    availability: { kind: 'always', openHour: 11, closeHour: 20 },
  },
  {
    id: 'seed-central-library',
    name: 'Seattle Central Library',
    subcategory: 'library',
    lat: 47.6067, lng: -122.3325,
    description: "Rem Koolhaas's iconic glass-and-steel library. Free to explore the Book Spiral, Red Floor and top-floor views.",
    availability: { kind: 'always', openHour: 10, closeHour: 20 },
  },
  {
    id: 'seed-fremont-troll',
    name: 'Fremont Troll',
    subcategory: 'art',
    lat: 47.651, lng: -122.3475,
    description: 'The 18-foot troll clutching a real VW Bug under the Aurora Bridge. Free, weird, very Seattle. Visit any time.',
    availability: allDay,
  },
  {
    id: 'seed-olympic-sculpture-park',
    name: 'Olympic Sculpture Park',
    subcategory: 'art',
    lat: 47.6166, lng: -122.3554,
    description: "Seattle Art Museum's free outdoor sculpture park on the waterfront, with big art and big views.",
    availability: { kind: 'always', openHour: 6, closeHour: 22 },
  },
  {
    id: 'seed-frye-art-museum',
    name: 'Frye Art Museum',
    subcategory: 'art',
    lat: 47.609, lng: -122.322,
    description: 'Always-free First Hill art museum with rotating exhibitions and a permanent salon-style collection.',
    availability: { kind: 'always', openHour: 11, closeHour: 17 },
  },
  {
    id: 'seed-ballard-locks',
    name: 'Hiram M. Chittenden (Ballard) Locks',
    subcategory: 'landmark',
    lat: 47.6656, lng: -122.3972,
    description: 'Watch boats rise and fall between fresh and salt water, plus a free fish ladder and botanical gardens.',
    availability: { kind: 'always', openHour: 7, closeHour: 21 },
  },
  {
    id: 'seed-pike-place-market',
    name: 'Pike Place Market',
    subcategory: 'market',
    lat: 47.6097, lng: -122.3422,
    description: 'Wander the stalls, watch the fish fly, find the gum wall. Free to explore this historic public market.',
    availability: { kind: 'always', openHour: 9, closeHour: 18 },
  },
  {
    id: 'seed-waterfall-garden-park',
    name: 'Waterfall Garden Park',
    subcategory: 'garden',
    lat: 47.6005, lng: -122.332,
    description: 'A hidden Pioneer Square pocket park with a 22-foot artificial waterfall — a quiet free oasis.',
    availability: { kind: 'always', openHour: 8, closeHour: 17 },
  },
]
