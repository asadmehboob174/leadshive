import { z } from 'zod'
import { auth } from '@/lib/auth'
import { findDecisionMaker } from '@/lib/api/hunter'
import { scrapeEmailFromContactPage } from '@/lib/api/firecrawl'
import { searchPeopleByCompany } from '@/lib/api/apollo'
import { deductCredits, getUserCredits } from '@/lib/credits'
import { CREDIT_COSTS, PLANS } from '@/config/plans'

const EmailFindSchema = z.object({
  domain: z.string().min(1).max(253),
  jobTitles: z.array(z.string().min(1)).min(1).max(10),
  countries: z.array(z.string()).optional().default([]),
})

const COST = CREDIT_COSTS.baseLead // 1 credit

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const json = await request.json().catch(() => null)
  const body = EmailFindSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }
  const { domain, jobTitles, countries } = body.data

  // RULE CREDITS-1: check credits before calling paid API
  const currentCredits = await getUserCredits(session.user.id)
  if (currentCredits < COST) {
    return Response.json(
      { error: `Need ${COST} credits, have ${currentCredits}`, code: 'OUT_OF_CREDITS' },
      { status: 402 },
    )
  }

  // Step 1: Try Hunter.io (best for companies 50+ employees with indexed emails)
  const person = await findDecisionMaker(domain, jobTitles, session.user.id)

  if (person) {
    const remaining = await deductCredits(session.user.id, COST, `Email find: ${domain}`)
    return Response.json({
      person_name: person.person_name,
      person_title: person.person_title,
      person_email: person.person_email,
      email_confidence: person.email_confidence,
      email_title_matched: person.titleMatched,
      source: 'hunter',
      creditsUsed: COST,
      creditsRemaining: remaining,
    })
  }

  // Step 2: Apollo people search — better EU/FR coverage than Hunter.io
  const planKey = (session.user.plan ?? 'free') as keyof typeof PLANS
  const plan = PLANS[planKey] ?? PLANS.free
  if (plan.canUseLinkedIn) {
    try {
      const apolloPeople = await searchPeopleByCompany(domain, jobTitles, session.user.id, 1)
      const ap = apolloPeople[0]
      if (ap?.person_email || ap?.person_name) {
        const remaining = await deductCredits(session.user.id, COST, `Email find (Apollo): ${domain}`)
        return Response.json({
          person_name: ap.person_name,
          person_title: ap.person_title ?? '',
          person_email: ap.person_email ?? '',
          email_confidence: 75,
          email_title_matched: true,
          source: 'apollo',
          creditsUsed: COST,
          creditsRemaining: remaining,
        })
      }
    } catch {
      // fall through to Firecrawl
    }
  }

  // Step 3: Fallback — scrape the company contact page directly with Firecrawl.
  // Works for small companies that Hunter.io doesn't index.
  const scraped = await scrapeEmailFromContactPage(domain, session.user.id)

  if (!scraped) {
    return Response.json(
      { error: 'No contacts found — this company may be too small or not indexed yet' },
      { status: 404 },
    )
  }

  const remaining = await deductCredits(session.user.id, COST, `Email find (scraped): ${domain}`)

  return Response.json({
    person_name: '',
    person_title: '',
    person_email: scraped.email,
    email_confidence: 70,  // scraped from public page — reasonably confident
    source: 'scraped',
    creditsUsed: COST,
    creditsRemaining: remaining,
  })
}
