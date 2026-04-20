import { auth } from '@/lib/auth'
import { z } from 'zod'
import { deductCredits } from '@/lib/credits'
import { validateLeadsWithGrok } from '@/lib/ai/validator'
import type { Lead } from '@/types/lead'

const EnrichSchema = z.object({
  lead: z.any(), // Accept the full lead object
  targetIndustry: z.array(z.string()).default([]),
  targetJobTitles: z.array(z.string()).default([]),
})

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const json = await request.json().catch(() => null)
  const body = EnrichSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }

  const { lead, targetIndustry, targetJobTitles } = body.data

  try {
    // We charge 1 credit for deep enrichment (Firecrawl scrape)
    const required = 1
    // TODO: Ideally check if user has >= 1 credit before proceeding
    
    // Pass the single lead through the deep enrichment pipeline
    const validLeads = await validateLeadsWithGrok(
      [lead as Lead], 
      targetIndustry, 
      targetJobTitles, 
      session.user.id, 
      true // useDeepEnrich = true triggers Firecrawl
    )

    const enrichedLead = validLeads[0]
    
    // Deduct credits
    const remaining = await deductCredits(
      session.user.id,
      required,
      `Deep Enrich (Firecrawl): ${lead.company_domain}`,
    )

    return Response.json({
      lead: enrichedLead || null, // null if Grok rejected it
      creditsRemaining: remaining,
    })
  } catch (err: unknown) {
    console.error('[/api/leads/enrich]', err)
    return Response.json({ error: 'Enrichment failed' }, { status: 500 })
  }
}
