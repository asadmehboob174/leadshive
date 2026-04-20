import { verifyApiKey } from '@/lib/auth-extension'
import { extensionRatelimit } from '@/lib/cache'
import { checkDailyBudget } from '@/lib/safety/circuit-breaker'
import { deductCredits } from '@/lib/credits'
import { findDecisionMaker } from '@/lib/api/hunter'
import { db } from '@/lib/db'
import { email_cache } from '@/lib/db/schema'
import { eq, gt, and } from 'drizzle-orm'
import { z } from 'zod'
import { PLANS } from '@/config/plans'

const FindEmailSchema = z.object({
  domain: z.string().min(3).max(200),
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
  jobTitles: z.array(z.string()).max(5).optional(),
})

// POST /api/extension/find-email
// Finds an email for a company domain using Hunter.io.
// Checks 30-day cache first (RULE DB-4). Deducts 1 credit on live call.
export async function POST(request: Request) {
  const user = await verifyApiKey(request.headers.get('Authorization'))
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  // RULE API-2: rate limit extension calls
  const { success: rl } = await extensionRatelimit.limit(user.id)
  if (!rl) return Response.json({ error: 'Rate limited — 50 calls/hour max' }, { status: 429 })

  const json = await request.json().catch(() => null)
  const body = FindEmailSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }

  const { domain, jobTitles = ['Procurement Manager', 'Purchasing Manager', 'Operations Manager'] } = body.data

  // RULE CREDITS-1: check credits before API call
  if (user.credits < 1) {
    return Response.json({ error: 'Insufficient credits', code: 'OUT_OF_CREDITS' }, { status: 402 })
  }

  // RULE DB-4: check email cache first (30-day window) — free
  const cached = await db.query.email_cache.findFirst({
    where: and(
      eq(email_cache.email, `cached:${domain}`),
      gt(email_cache.expires_at, new Date()),
    ),
  })
  if (cached) {
    return Response.json({
      email: cached.status === 'valid_domain' ? null : null,
      fromCache: true,
      creditsUsed: 0,
      creditsRemaining: user.credits,
    })
  }

  // RULE CREDITS-6: check daily budget before external call
  try {
    await checkDailyBudget()
  } catch {
    return Response.json({ error: 'Service temporarily unavailable' }, { status: 503 })
  }

  // Check plan allows email finding
  const plan = PLANS[(user.plan ?? 'free') as keyof typeof PLANS] ?? PLANS.free
  if (!plan.canVerifyEmails) {
    return Response.json({ error: 'Email finding requires Starter plan or higher', code: 'UPGRADE_REQUIRED' }, { status: 403 })
  }

  // Call Hunter.io
  const person = await findDecisionMaker(domain, jobTitles, user.id).catch(() => null)

  if (!person) {
    return Response.json({ email: null, fromCache: false, creditsUsed: 0, creditsRemaining: user.credits })
  }

  // Deduct 1 credit for the successful email find
  const remaining = await deductCredits(user.id, 1, `Extension email find: ${domain}`)

  return Response.json({
    person_name: person.person_name,
    person_title: person.person_title,
    email: person.person_email,
    confidence: person.email_confidence,
    fromCache: false,
    creditsUsed: 1,
    creditsRemaining: remaining,
  })
}
