# LeadHive — B2B Lead Generation SaaS

> Next.js 15 · NextAuth.js v5 · Neon PostgreSQL · Drizzle ORM · Shadcn/ui · Polar · Resend

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Fill in all values in .env.local
```

### 3. Push DB schema to Neon
```bash
npm run db:push
```

### 4. Run dev server
```bash
npm run dev
```

## Required Environment Variables (MVP)

See [.env.example](.env.example) for the full list.

Minimum to run locally:
- `DATABASE_URL` — Neon connection string
- `AUTH_SECRET` — min 32 chars random string (`openssl rand -base64 32`)
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — Google OAuth credentials
- `RESEND_API_KEY` — for magic link emails
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — rate limiting
- `SERPAPI_KEY` — for lead search (Phase 2)
- `HUNTER_API_KEY` — for email finder (Phase 2)

## Google OAuth Setup

1. [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials
2. Create OAuth 2.0 Client ID
3. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://leadhive-staging.vercel.app/api/auth/callback/google`
   - `https://leadhive.com/api/auth/callback/google`

## Architecture

See [LeadHive_Implementation_Plan.md](../LeadHive_Implementation_Plan.md) for full spec.

Key files:
- `config/plans.ts` — **single source of truth** for all plan limits and credit costs
- `lib/credits.ts` — atomic credit deduction (always in DB transaction)
- `lib/guards/plan-guard.ts` — plan feature enforcement
- `lib/safety/circuit-breaker.ts` — daily API cost limit ($5 dev / $100 prod)
- `lib/db/schema.ts` — full Drizzle schema (all 16 tables)

## Phase Status

- [x] Phase 1 — Foundation (auth, DB schema, credits, guards, circuit breaker)
- [ ] Phase 2 — Core Search (SerpAPI + Hunter.io, cache, search page)
- [ ] Phase 3 — Lead Management (save, export CSV, lists)
- [ ] Phase 4 — Payments + Emails (Polar, PayPal, Resend)
- [ ] Phase 5 — Public Pages + SEO (landing, pricing, industry pages)
- [ ] Phase 6 — Chrome Extension (Plasmo)
- [ ] Phase 7 — Advanced (LinkedIn, ZeroBounce, white-label)

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run typecheck    # TypeScript strict check
npm run db:push      # Push schema to Neon
npm run db:studio    # Drizzle Studio (DB browser)
npm run db:generate  # Generate migration files
```
