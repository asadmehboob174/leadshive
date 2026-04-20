import { auth } from '@/lib/auth'
import { verifyEmail } from '@/lib/api/zerobounce'
import { deductCredits } from '@/lib/credits'
import { searchRatelimit } from '@/lib/cache'
import { PLANS } from '@/config/plans'
import { z } from 'zod'

const VerifySchema = z.object({
  email: z.string().email().max(300),
})

// POST /api/email/verify
// Verifies a single email via ZeroBounce. Costs 1 credit.
// Starter+ only (canVerifyEmails).
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // RULE API-2: rate limit
  const { success: rl } = await searchRatelimit.limit(session.user.id)
  if (!rl) return Response.json({ error: 'Rate limited' }, { status: 429 })

  // RULE SEC-2: validate input
  const json = await request.json().catch(() => null)
  const body = VerifySchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid email', details: body.error.flatten() }, { status: 400 })
  }

  const planKey = (session.user.plan ?? 'free') as keyof typeof PLANS
  const plan = PLANS[planKey] ?? PLANS.free

  if (!plan.canVerifyEmails) {
    return Response.json(
      { error: 'Email verification requires Starter plan or higher', code: 'UPGRADE_REQUIRED' },
      { status: 403 },
    )
  }

  // RULE CREDITS-1: check credits before API call
  if ((session.user.credits ?? 0) < 1) {
    return Response.json({ error: 'Insufficient credits', code: 'OUT_OF_CREDITS' }, { status: 402 })
  }

  try {
    const result = await verifyEmail(body.data.email, session.user.id)

    let creditsUsed = 0
    if (!result.fromCache) {
      creditsUsed = 1
      await deductCredits(session.user.id, 1, `Email verify: ${body.data.email}`)
    }

    return Response.json({
      email: result.email,
      isValid: result.isValid,
      status: result.status,
      confidence: result.confidence,
      fromCache: result.fromCache,
      creditsUsed,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (message === 'DAILY_BUDGET_EXCEEDED') {
      return Response.json({ error: 'Service temporarily unavailable' }, { status: 503 })
    }
    return Response.json({ error: 'Verification failed' }, { status: 500 })
  }
}
