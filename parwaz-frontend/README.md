# Parwaz AI — Frontend

**Your journey. Reimagined by AI.**

A production-quality multi-page React + TypeScript frontend for Parwaz AI,
built to consume the existing FastAPI backend (auth, trips, favorites,
recommendations, and the LangChain/Gemini-powered planner). No AI logic,
API keys, or database access live in this app — everything AI-related is
delegated to the backend.

---

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 3
- React Router v7
- Axios (with automatic access-token refresh on 401)
- lucide-react icons
- date-fns

---

## Getting started

```bash
npm install
cp .env.example .env   # set VITE_API_BASE_URL to your backend
npm run dev
```

The backend (see the companion `parwaz-backend` project) must be running —
by default at `http://localhost:8000` — for auth, trips, favorites, and the
AI planner to work. The Explore/Home discovery pages work standalone since
their destination content is static.

```bash
npm run build      # production build → dist/
npm run preview    # preview the production build locally
```

---

## Project structure

```
src/
├── components/
│   ├── layout/        Navbar, MobileNav, Footer, Sidebar
│   ├── home/           Hero, PopularDestinations, HowItWorks, Features
│   ├── planner/         TripPrompt (chat), TripForm, PlannerLoading, PlanningProgress
│   ├── trip/             Trip Details dashboard sections (itinerary, hotels,
│   │                     restaurants, attractions, flights, weather, budget,
│   │                     packing checklist, travel tips)
│   ├── destinations/     DestinationCard, DestinationGrid
│   └── common/           Button, Modal, Loading, EmptyState, ErrorState
│
├── pages/               One file per route (see Routes below)
├── services/api.ts      All backend calls in one place
├── context/AuthContext.tsx
├── hooks/                useAuth, useTrips
├── types/                TypeScript interfaces matching the FastAPI schemas
├── data/destinations.ts  Static Phase-1 destination content (presentational only)
└── utils/                 storage (token persistence), formatters
```

---

## Routes

| Path | Page | Protected |
|---|---|---|
| `/` | Home | |
| `/explore` | Explore destinations | |
| `/planner` | AI trip planner | ✅ |
| `/trip/:id` | Trip details dashboard | ✅ |
| `/trips` | My Trips | ✅ |
| `/favorites` | Favorites | ✅ |
| `/login` | Login | |
| `/register` | Register | |
| `/profile` | Profile | ✅ |
| `/settings` | Settings | ✅ |

Unauthenticated users hitting a protected route are redirected to `/login`
and returned to where they were headed after logging in.

---

## Backend integration notes

- `src/services/api.ts` covers every endpoint the backend exposes:
  `register`, `login`, `refreshToken` (automatic, via an axios response
  interceptor), `logout`, `getCurrentUser`, `updateProfile`,
  `changePassword`, `generateTrip`, `askTravelAssistant`, `getTrips`,
  `getTrip`, `createTrip`, `updateTrip`, `deleteTrip`, `getFavorites`,
  `addFavorite`, `removeFavorite`, and the recommendations endpoints.
- **Two planner modes, mapped to what the backend actually supports:**
  the spec called for a free-text "AI Prompt" mode. The backend's
  `/planner/generate` endpoint requires structured fields (dates, budget,
  etc.) rather than parsing free text, so the prompt mode is wired to the
  conversational `/planner/chat` endpoint instead, with a clear hand-off to
  the structured form (`/planner/generate`) for a full itinerary. The
  Home hero's prompt card carries its text through to this mode when you
  click "Plan My Trip".
- Trip Details renders the structured itinerary (`trip.itinerary_json`) when
  available, and falls back to the raw `itinerary_markdown` otherwise.
- Destination imagery/descriptions (`src/data/destinations.ts`) are static
  frontend content — the backend doesn't serve destination media, only
  planning data and trip-count-based recommendations.
- Auth tokens are stored in `localStorage` (`src/utils/storage.ts`). On a
  401 that isn't from an `/auth/*` call, the API layer automatically
  attempts a refresh once before giving up and broadcasting a
  `parwaz:unauthorized` event, which `AuthContext` listens for to clear
  session state.

---

## Environment variables

```env
VITE_API_BASE_URL=http://localhost:8000
```

The frontend never contains `GOOGLE_API_KEY`, `GEMINI_API_KEY`,
`DATABASE_URL`, or `JWT_SECRET` — those stay on the backend.

---

## Design system

- Fonts: **Geist** (UI) and **Special Elite** (wordmark only), loaded via
  Google Fonts in `index.html`.
- Colors: `parwaz-dark`, `parwaz-text`, `parwaz-muted`, `parwaz-cream`,
  `parwaz-sand`, `parwaz-terracotta`, `parwaz-green` — configured in
  `tailwind.config.js`.
- Cream backgrounds, warm neutral accents, glassmorphism on the hero prompt
  card, soft shadows, rounded cards, restrained animation
  (`animate-fadeIn`, `animate-slideUp`, `duration-300 ease-out`
  hover/press states throughout).

---

## Accessibility

Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), labeled form
inputs, `aria-label`s on icon-only buttons, keyboard-dismissible modal
(`Escape` + focus trap via portal), and visible focus rings on interactive
elements.
