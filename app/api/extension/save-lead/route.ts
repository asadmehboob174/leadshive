import { verifyApiKey } from '@/lib/auth-extension'
import { extensionRatelimit } from '@/lib/cache'
import { checkDailyBudget } from '@/lib/safety/circuit-breaker'
import { deductCredits } from '@/lib/credits'
import { db } from '@/lib/db'
import { leads, lead_lists, lead_list_items, audit_logs } from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { CREDIT_COSTS, PLANS } from '@/config/plans'

const SaveLeadSchema = z.object({
  companyName: z.string().min(1).max(300),
  companyDomain: z.string().max(200).optional(),
  companyWebsite: z.string().url().max(500).optional(),
  companyLinkedIn: z.string().url().max(500).optional(),
  companyIndustry: z.string().max(200).optional(),
  companyCountry: z.string().max(100).optional(),
  personName: z.string().max(200).optional(),
  personTitle: z.string().max(200).optional(),
  personLinkedIn: z.string().url().max(500).optional(),
  personEmail: z.string().email().max(300).optional(),
  source: z.enum(['linkedin', 'website', 'google', 'directory']).default('website'),
  sourceUrl: z.string().url().max(500).optional(),
  listName: z.string().max(200).optional(), // optional: save to a named list
})

// POST /api/extension/save-lead
// Saves a lead captured from any website via the Chrome extension.
// Credit cost: 1 (company only) up to 6 (full lead + email + linkedin)
// Auth: Bearer lh_... API key
export async function POST(request: Request) {
  const user = await verifyApiKey(request.headers.get('Authorization'))
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  // RULE API-2: rate limit — 50 saves per hour per extension key
  const { success: rl } = await extensionRatelimit.limit(user.id)
  if (!rl) {
    return Response.json({ error: 'Rate limited — 50 saves/hour max', code: 'RATE_LIMITED' }, { status: 429 })
  }

  // RULE SEC-2: validate all inputs
  const json = await request.json().catch(() => null)
  const body = SaveLeadSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }

  const data = body.data

  // Calculate credit cost based on the flat model
  const creditCost = CREDIT_COSTS.baseLead

  // RULE CREDITS-1: check credits BEFORE any write
  if (user.credits < creditCost) {
    return Response.json(
      { error: 'Insufficient credits', required: creditCost, available: user.credits, code: 'OUT_OF_CREDITS' },
      { status: 402 },
    )
  }

  // Check LinkedIn is allowed for this plan
  if (data.personLinkedIn) {
    const plan = PLANS[(user.plan ?? 'free') as keyof typeof PLANS] ?? PLANS.free
    if (!plan.canUseLinkedIn) {
      return Response.json({ error: 'LinkedIn data requires Growth plan or higher', code: 'UPGRADE_REQUIRED' }, { status: 403 })
    }
  }

  // RULE CREDITS-6: check daily budget
  try {
    await checkDailyBudget()
  } catch {
    return Response.json({ error: 'Service temporarily unavailable' }, { status: 503 })
  }

  // Save lead to DB (RULE DB-6: use .returning())
  const [lead] = await db
    .insert(leads)
    .values({
      company_name: data.companyName,
      company_domain: data.companyDomain,
      company_website: data.companyWebsite,
      company_linkedin: data.companyLinkedIn,
      company_industry: data.companyIndustry,
      company_country: data.companyCountry,
      person_name: data.personName,
      person_title: data.personTitle,
      person_linkedin: data.personLinkedIn,
      person_email: data.personEmail,
      source: data.source,
      source_url: data.sourceUrl,
    })
    .returning()

  // Optionally add to a named list (create if not exists)
  if (data.listName && lead) {
    let list = await db.query.lead_lists.findFirst({
      where: and(eq(lead_lists.user_id, user.id), eq(lead_lists.name, data.listName), isNull(lead_lists.team_id)),
    })

    if (!list) {
      const [newList] = await db
        .insert(lead_lists)
        .values({ user_id: user.id, name: data.listName, total_leads: 0 })
        .returning()
      list = newList
    }

    await db
      .insert(lead_list_items)
      .values({ list_id: list.id, lead_id: lead.id })
      .onConflictDoNothing()
  }

  // Audit log
  await db.insert(audit_logs).values({
    user_id: user.id,
    action: 'extension_save',
    metadata: { company: data.companyName, source: data.source, credits: creditCost },
  })

  // RULE DB-1: deduct credits atomically after successful save
  const remaining = await deductCredits(user.id, creditCost, `Extension save: ${data.companyName}`)

  return Response.json({
    success: true,
    leadId: lead?.id,
    creditsUsed: creditCost,
    creditsRemaining: remaining,
  })
}
