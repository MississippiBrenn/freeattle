# 🌲 Freeattle

A map of **free things to do around Seattle** — parks, playgrounds & playfields;
water spots like splash pads, beaches & wading pools; and activities like visiting
the cats at Twice Sold Tales. Filter by **category**, scrub through **time of day**,
and jump to any **date within a year** — so summer splash pads show up in July but
not in January. Sign in with Google to **add your own recommendations**.

Built with **React + Vite**, **Leaflet + OpenStreetMap** (free, no API key), and
**Firebase** (Google auth + Firestore).

---

## Quick start (runs immediately, no setup)

```bash
npm install
npm run dev
```

Open the printed URL (usually http://localhost:5173).

Out of the box the app runs in **Local Demo Mode**:

- Sign-in is a mocked local account (click “Sign in (demo)”).
- The map is populated with ~25 real, curated Seattle free spots.
- Any spot you add is saved to **your browser only** (localStorage).

That’s enough to explore every feature. To make sign-in and submissions **real and
shared**, connect Firebase below.

---

## Connect Firebase (real Google sign-in + shared cloud data)

1. Create a free project at <https://console.firebase.google.com>.
2. **Build → Authentication → Sign-in method →** enable **Google**.
3. **Build → Firestore Database →** create a database (Production mode is fine).
4. **Project settings ⚙️ → Your apps → Web app (`</>`)** → register an app and copy
   the config values.
5. In this folder:
   ```bash
   cp .env.example .env.local
   ```
   Paste your values into `.env.local` (the `VITE_FIREBASE_*` keys).
6. Publish the included security rules (`firestore.rules`) — either paste them into
   **Firestore → Rules** in the console, or with the Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules
   ```
7. Restart `npm run dev`.

Now sign-in uses real Google accounts and every submission is written to the shared
`spots` collection in Firestore, live-updating for everyone.

> The curated seed spots always show regardless of Firebase — community submissions
> are merged on top of them.

---

## How the time & season filtering works

Every spot has an `availability` describing when it’s worth visiting
(see [`src/lib/availability.js`](src/lib/availability.js)):

- **`always`** — open year-round (most parks, beaches, landmarks), with daily hours.
- **`seasonal`** — summer-only (splash pads, wading pools). These disappear from the
  map outside the season window (default **Jun 1 – Sep 15**).
- **`event`** — a one-time thing on a specific date, with a time window.

The bottom **time bar** lets you pick any date from **one year ago to one year ahead**
and either a specific **hour** or **“All day.”** The map shows only what’s active then:
a spot is shown if it’s available on that date **and** (in hour mode) open at that hour.

---

## Project structure

```
src/
  App.jsx                 # top-level state: time view, filters, add flow
  firebase.js             # Firebase init + graceful local-mode fallback
  data/
    categories.js         # 3 categories, subcategories, emoji icons & colors
    seedSpots.js          # curated real Seattle free spots
  lib/
    availability.js       # seasonal + time-of-day logic and formatting
    seattle.js            # map center + greater-Seattle bounds
  hooks/
    useAuth.js            # Google auth (real or mocked)
    useSpots.js           # seed + Firestore/localStorage merge, addSpot()
  components/
    MapView.jsx           # Leaflet map, emoji pins, popups, click-to-place
    CategoryFilter.jsx    # category toggle chips
    TimeControls.jsx      # date picker + hour slider + all-day toggle
    AddSpotModal.jsx      # submission form (category, hours, season/event)
    AuthButton.jsx        # sign-in / account menu
```

## Notes & ideas for next

- Seed coordinates are placed at real locations but are approximate.
- Per-spot custom season windows are supported by the data model but the Add form
  currently offers the standard summer window; easy to extend.
- Nice next steps: upvotes, photos, moderation/report flow, list view, share links.
