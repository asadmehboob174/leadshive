import { auth } from '@/lib/auth'
import { SearchSchema } from '@/lib/schemas/search'
import { searchRatelimit, redis, buildCacheKey } from '@/lib/cache'
import { checkSearchAllowed } from '@/lib/guards/plan-guard'
import { deductCredits } from '@/lib/credits'
import { searchApollo } from '@/lib/api/apollo'
import { searchLinkedInApify } from '@/lib/api/apify'
import { findEmailByLinkedIn } from '@/lib/api/prospeo'
import { validateLeadsWithGrok } from '@/lib/ai/validator'
import { db } from '@/lib/db'
import { search_history, users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { PLANS } from '@/config/plans'
import type { Lead } from '@/types/lead'

export async function POST(request: Request) {
  // RULE AUTH-2: always get session server-side, never trust client
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // RULE SEC-2: validate all inputs with Zod
  const json = await request.json().catch(() => null)
  const body = SearchSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }
  const params = body.data

  // RULE API-2: rate limit per user
  const { success: rl } = await searchRatelimit.limit(session.user.id)
  if (!rl) {
    return Response.json({ error: 'Too many searches. Wait 1 minute.' }, { status: 429 })
  }

  // RULE CREDITS-1: check credits + plan limits BEFORE any API call
  const guard = await checkSearchAllowed(session.user.id, params)
  if (!guard.allowed) {
    return Response.json(
      { error: guard.message, code: guard.code },
      { status: guard.code === 'OUT_OF_CREDITS' ? 402 : 403 },
    )
  }
  const { required } = guard

  // Cache disabled in development for testing
  const cacheKey = buildCacheKey(params)
  if (process.env.NODE_ENV !== 'development') {
    const cached = await redis.get<Lead[]>(cacheKey)
    if (cached) {
      const [user] = await db
        .select({ credits: users.credits })
        .from(users)
        .where(eq(users.id, session.user.id))

      await db.insert(search_history).values({
        user_id: session.user.id,
        query: params,
        results_count: cached.length,
        credits_used: 0,
      })

      return Response.json({
        leads: cached,
        creditsUsed: 0,
        creditsRemaining: user?.credits ?? session.user.credits,
        fromCache: true,
        totalFound: cached.length,
      })
    }
  }

  const tag = `[search:${params.engine}|${params.industry[0]}/${params.country.join(',')}]`
  let leads: Lead[] = []

  try {
    const t0 = Date.now()

    if (params.engine === 'apollo') {
      // MODE A: Apollo Engine
      console.log(`${tag} Triggering Apollo Engine...`)
      
      // If researchMode is ON, cap the limit to 5 to avoid timeouts
      const actualLimit = params.researchMode ? Math.min(params.limit, 5) : params.limit
      leads = await searchApollo(params, session.user.id, actualLimit)
      
      // Validate with Grok (pass researchMode flag)
      leads = await validateLeadsWithGrok(leads, params.industry, params.jobTitles || [], session.user.id, params.researchMode)
      
    } else {
      // MODE B: LinkedIn Engine (Apify + Prospeo + Grok)
      console.log(`${tag} Triggering LinkedIn Engine...`)
      
      // 1. Scrape LinkedIn profiles
      // Cap at 5 if researchMode is true
      const actualLimit = params.researchMode ? Math.min(params.limit, 5) : params.limit
      const rawLeads = await searchLinkedInApify({ ...params, limit: actualLimit }, session.user.id)
      
      // 2. Validate relevance using Grok LLM
      const validLeads = await validateLeadsWithGrok(rawLeads, params.industry, params.jobTitles || [], session.user.id, params.researchMode)
      
      // 3. Find emails via Prospeo (Always for LinkedIn Engine)
      leads = await Promise.all(
        validLeads.map(async (lead) => {
          if (!lead.person_linkedin) return lead

          const prospeoData = await findEmailByLinkedIn(lead.person_linkedin, session.user.id)
          if (prospeoData) {
            return {
              ...lead,
              person_email: prospeoData.person_email,
              email_status: prospeoData.email_status,
              email_verified: prospeoData.email_status === 'VALID',
              email_confidence: prospeoData.email_status === 'VALID' ? 100 : 70,
              // Enrich missing company details from Prospeo
              company_name: lead.company_name || prospeoData.company_name,
              company_domain: lead.company_domain || prospeoData.company_domain,
            }
          }
          return lead
        })
      )
    }

    console.log(`${tag} DONE in ${Date.now()-t0}ms | leads=${leads.length} | credits=${required}`)

    // Cache 24h in production only
    if (process.env.NODE_ENV !== 'development') {
      await redis.setex(cacheKey, 86_400, JSON.stringify(leads))
    }

    // RULE CREDITS-1: deduct AFTER successful API call (RULE DB-1: atomic transaction inside)
    const remaining = await deductCredits(
      session.user.id,
      required,
      `Lead search (${params.engine}): ${params.industry.slice(0, 2).join(', ')}`,
    )

    await db.insert(search_history).values({
      user_id: session.user.id,
      query: params,
      results_count: leads.length,
      credits_used: required,
    })

    return Response.json({
      leads,
      creditsUsed: required,
      creditsRemaining: remaining,
      fromCache: false,
      totalFound: leads.length,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (message === 'DAILY_BUDGET_EXCEEDED') {
      return Response.json(
        { error: 'Service temporarily unavailable. Daily limit reached.' },
        { status: 503 },
      )
    }
    console.error('[/api/leads/search]', err)
    return Response.json({ error: 'Search failed. Please try again.' }, { status: 500 })
  }
}
