import { generateObject } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'
import { z } from 'zod'
import type { Lead } from '@/types/lead'
import { scrapeCompanyWebsite } from '@/lib/api/firecrawl-enrich'

// Initialize Grok via the OpenAI-compatible endpoint
const xai = createOpenAI({
  name: 'xai',
  baseURL: 'https://api.x.ai/v1',
  apiKey: process.env.GROK_API_KEY,
})

// Schema for the LLM response
const ValidationSchema = z.object({
  is_valid: z.boolean().describe('True if the lead perfectly matches the target criteria, false otherwise.'),
  reason: z.string().describe('Short explanation of why it was approved or rejected.'),
  extracted_email: z.string().optional().describe('Any valid email address found in the website markdown. E.g. info@, sales@, or a personal email. Null if none found.'),
})

/**
 * Validates a batch of leads against the requested target criteria using Grok.
 * If useDeepEnrich is true, it will scrape the company website via Firecrawl 
 * and feed the markdown to Grok for a highly accurate validation + email extraction.
 */
export async function validateLeadsWithGrok(
  leads: Lead[],
  targetIndustry: string[],
  targetJobTitles: string[],
  userId: string,
  useDeepEnrich = false,
): Promise<Lead[]> {
  if (!process.env.GROK_API_KEY || leads.length === 0) {
    return leads // Skip validation if not configured
  }

  const validLeads: Lead[] = []

  // Process in small batches or sequentially to avoid rate limits
  await Promise.all(
    leads.map(async (lead) => {
      try {
        let websiteContext = ''
        
        // DEEP ENRICHMENT: Scrape the website for context
        if (useDeepEnrich && lead.company_domain) {
          console.log(`[Deep Enrich] Scraping ${lead.company_domain} ...`)
          const scrapeResult = await scrapeCompanyWebsite(lead.company_domain, userId)
          if (scrapeResult?.markdown) {
            // Trim markdown to save token costs (first 3000 chars is usually enough for context/footer emails)
            websiteContext = `\n\nCompany Website Content (Scraped):\n${scrapeResult.markdown.substring(0, 3000)}`
          }
        }

        const { object } = await generateObject({
          model: xai('grok-beta'), // or grok-2-latest
          schema: ValidationSchema,
          prompt: `
You are a strict B2B Data Quality Validator. 
Your job is to review a lead profile and determine if it strictly matches the user's search criteria.

User Criteria:
- Target Industries: ${targetIndustry.join(', ') || 'Any'}
- Target Job Titles: ${targetJobTitles.join(', ') || 'Any'}

Lead Profile:
- Name: ${lead.person_name || 'N/A'}
- Title: ${lead.person_title || 'N/A'}
- Company: ${lead.company_name || 'N/A'}
- Industry: ${lead.company_industry || 'N/A'}
${websiteContext}

Rules:
1. If "Target Job Titles" is not "Any", the Lead's Title MUST be semantically equivalent to one of the target titles. (e.g., "Director of Marketing" matches "Marketing Manager", but "Software Engineer" does not).
2. If "Target Industries" is not "Any", the Company MUST reasonably operate in that industry. ${useDeepEnrich ? 'Use the provided Company Website Content to confirm their actual business!' : ''}
3. If the lead is missing a Title and Job Titles were requested, mark as false.
4. Be strict. Reject generic profiles or obvious mismatches.
${useDeepEnrich ? '5. If you see an email address in the Company Website Content (e.g., in a footer or contact section), extract it!' : ''}

Evaluate this lead and return whether it is valid.
`,
        })

        if (object.is_valid) {
          console.log(`[Grok] Approved: ${lead.person_name} at ${lead.company_name} - ${object.reason}`)
          
          let finalEmail = lead.person_email
          let emailStatus = lead.email_status
          
          // Apply fallback email if we didn't have one, but Grok found one
          if (!finalEmail && object.extracted_email) {
             finalEmail = object.extracted_email
             emailStatus = 'catch-all' // Mark as catch-all since it's scraped, not verified
             console.log(`[Deep Enrich] Fallback email found for ${lead.company_domain}: ${finalEmail}`)
          }

          validLeads.push({
            ...lead,
            person_email: finalEmail,
            email_status: emailStatus,
            // Tag it as AI validated / Deep Enriched
            source: lead.source 
              ? `${lead.source} (${useDeepEnrich ? 'Deep Enriched' : 'AI Verified'})` 
              : (useDeepEnrich ? 'Deep Enriched' : 'AI Verified'),
          })
        } else {
          console.log(`[Grok] Rejected: ${lead.person_name} at ${lead.company_name} - ${object.reason}`)
        }
      } catch (err) {
        console.warn(`[Grok] Validation failed for ${lead.company_domain}: ${(err as Error).message}`)
        // If validation fails due to network/API error, we keep the lead to be safe
        validLeads.push(lead)
      }
    })
  )

  return validLeads
}
