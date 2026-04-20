import { checkDailyBudget, logApiCost } from '@/lib/safety/circuit-breaker'

const FIRECRAWL_BASE = 'https://api.firecrawl.dev/v1'
const COST_PER_CALL = 0.01 // Assuming basic scrape

export type FirecrawlScrapeResult = {
  markdown: string
  metadata?: Record<string, unknown>
}

// Scrapes a company domain using Firecrawl to get its raw markdown content
export async function scrapeCompanyWebsite(
  domain: string,
  userId: string,
): Promise<FirecrawlScrapeResult | null> {
  await checkDailyBudget()

  const apiKey = process.env.FIRECRAWL_API_KEY
  if (!apiKey) return null

  // Ensure domain has protocol
  const urlToScrape = domain.startsWith('http') ? domain : `https://${domain}`
  
  const start = Date.now()
  let success = true
  let errorCode: string | undefined

  try {
    const res = await fetch(`${FIRECRAWL_BASE}/scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        url: urlToScrape,
        formats: ['markdown'],
        // Don't crawl, just scrape the homepage for performance
        onlyMainContent: true, 
      }),
      // Set a strict timeout since scraping can be slow
      signal: AbortSignal.timeout(10_000), 
    })

    if (!res.ok) {
      success = false
      errorCode = `HTTP_${res.status}`
      return null
    }

    const data = await res.json()
    if (!data.success || !data.data?.markdown) {
      success = false
      errorCode = 'No markdown found'
      return null
    }

    return {
      markdown: data.data.markdown,
      metadata: data.data.metadata,
    }
  } catch (err) {
    success = false
    errorCode = (err as Error).message
    return null
  } finally {
    await logApiCost({
      apiName: 'firecrawl',
      endpoint: 'scrape-enrich',
      creditsUsed: 1, // 1 scrape credit
      costUsd: COST_PER_CALL,
      userId,
      cacheHit: false,
      responseTimeMs: Date.now() - start,
      success,
      errorCode,
    })
  }
}
