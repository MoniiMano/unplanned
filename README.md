# Unplanned

An editorial local-experience guide for Bengaluru. Discover ideas by mood, time or budget, explore them on a map, and put together a day out.

## Run locally

Requires Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check a change:

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite runs at desktop, tablet and phone widths. Set `PLAYWRIGHT_BASE_URL` to test against an already-running server. Map interaction tests block external tile requests so a public service outage does not block the regression suite.

## How it fits together

- `src/app` contains thin App Router pages. Feature components and business logic live in `src/features`, with shared primitives and layout in `src/components`.
- `src/data` contains the typed sample catalog. `src/services/api-client.ts` is the catalog adapter; discovery uses TanStack Query.
- The planner estimates time between stops from coordinates and travel mode, and calculates group activity costs explicitly. It does not check traffic, routes, venue hours, or transport fares.
- Zustand persists saved places, drafts, and saved trips on this device. Share links embed a validated, versioned snapshot of the itinerary, so recipients don’t need the sender’s browser data.
- The client-only map defaults to attributed OpenStreetMap tiles. Set `NEXT_PUBLIC_MAP_TILE_URL` and `NEXT_PUBLIC_MAP_TILE_ATTRIBUTION` at build time or pass a provider to `MapPreview`. See `src/features/map/map-model.ts`.

The catalog is sample data, not a live venue directory. Photography is illustrative and estimates aren’t verified prices, hours, or routes. Photo sources and licenses are listed in [`public/images/credits.html`](public/images/credits.html).
