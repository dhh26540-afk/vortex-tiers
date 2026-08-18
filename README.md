# Vortex Tiers — functional starter

A Next.js 15 + React 19 Minecraft PvP tier-testing site. This version includes a working local result store, result API, search/filtering, live leaderboards, and a tester submission modal.

## Run locally

Requirements: Node.js 20+

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Result API

`GET /api/results` returns recent results. Optional query parameters:
- `q` — search player/tester
- `mode` — Crystal, Sword, Axe, UHC, Mace, or SMP

`POST /api/results` accepts JSON:

```json
{
  "player": "PlayerName",
  "mode": "Crystal",
  "tier": "LT4",
  "tester": "TesterName",
  "discordUserId": "123456789"
}
```

If `BOT_API_SECRET` is configured, POST requests must include `x-bot-secret` with that value.

## Data

Development/local deployments persist results to `data/results.json`. On read-only/serverless hosting, the app falls back to process memory, so use a real database before deploying as a production service.

## Next production steps

- Replace the JSON store with PostgreSQL/Prisma or another hosted database.
- Add Discord OAuth and tester/admin roles.
- Validate Discord identities server-side.
- Add player profile routes and historical tier changes.
- Add rate limiting, audit logs, and moderation/reversal tools.

## Vercel deployment

The browser UI uses `lib/types.ts` for shared types/constants. The filesystem-backed `lib/store.ts` is server-only and is imported only by API routes. For production persistence on Vercel, replace the JSON file store with a database.
