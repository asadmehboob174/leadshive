# DECISIONS_LOG.md — LeadHive Technical Decisions

> Every major technical decision must be logged here before implementation.
> Format: Decision #N — Short Title — Date

---

### Decision #1 — NextAuth.js v5 over Clerk — 2026-04-18

**Context:** Need authentication for the SaaS platform.

**Options considered:**
- Option A: Clerk — managed auth, simple to set up
- Option B: NextAuth.js v5 — open source, self-hosted

**Decision:** Option B — NextAuth.js v5

**Reason:** Clerk costs $25+/month. NextAuth.js v5 is free, open-source, integrates natively with Next.js App Router, and supports Google + Magic Link (Resend) out of the box.

**Trade-offs accepted:** More boilerplate setup; we own the session DB tables.

---

### Decision #2 — Drizzle ORM over Prisma — 2026-04-18

**Context:** Need a TypeScript ORM for Neon PostgreSQL.

**Options considered:**
- Option A: Prisma — popular, great DX
- Option B: Drizzle — newer, Neon-native

**Decision:** Option B — Drizzle ORM

**Reason:** Drizzle has native Neon serverless support, generates smaller bundles, and is faster than Prisma for edge/serverless environments. Better TypeScript inference for complex queries.

**Trade-offs accepted:** Smaller ecosystem; fewer third-party resources.

---

### Decision #3 — neon-http driver over neon-serverless WebSocket — 2026-04-18

**Context:** How to connect Drizzle to Neon in a Next.js serverless environment.

**Options considered:**
- Option A: `@neondatabase/serverless` WebSocket driver
- Option B: `neon-http` HTTP driver via drizzle-orm/neon-http

**Decision:** Option B — HTTP driver

**Reason:** HTTP driver works better in Vercel Edge/serverless functions without WebSocket support. WebSocket driver requires `neonConfig.webSocketConstructor` setup.

**Trade-offs accepted:** Slightly higher latency per query vs WebSocket pooling.

---

### Decision #4 — DB placeholder URL for build-time static analysis — 2026-04-18

**Context:** Next.js `npm run build` runs static page collection which imports DB-dependent modules. Without DATABASE_URL, the build fails.

**Options considered:**
- Option A: Throw error at runtime only (lazy init)
- Option B: Use a valid-format placeholder URL so neon() passes URL validation at build time; real queries will fail but won't be called during static analysis

**Decision:** Option B — placeholder URL

**Reason:** The auth route handler is dynamic (ƒ), so it won't be called during build. The placeholder satisfies neon's URL format validation without making real connections.

**Trade-offs accepted:** No build-time DB validation; must set DATABASE_URL in .env.local before running dev server.

---
