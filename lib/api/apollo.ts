// Apollo.io — backup source for lead enrichment.
// Free tier: 75 credits/month. Available: contacts/search, accounts/search.
// people/match is paid-only — use Hunter.io for email enrichment instead.
import { checkDailyBudget, logApiCost } from '@/lib/safety/circuit-breaker'
import type { SearchParams } from '@/lib/schemas/search'
import type { Lead } from '@/types/lead'

const APOLLO_BASE = 'https://api.apollo.io/api/v1'
const COST_PER_CALL = 0.049

export type ApolloContact = {
  person_name: string
  person_title?: string
  person_email?: string
  company_name: string
  company_domain?: string
  company_linkedin?: string
  company_size?: string
}

// Searches Apollo's people database for decision-makers matching the given filters.
// Returns [] gracefully on any error — Apollo is a supplementary source.
export async function searchApollo(
  params: Pick<SearchParams, 'industry' | 'country' | 'jobTitles' | 'companySize'>,
  userId: string,
  limit = 10,
): Promise<Lead[]> {
  await checkDailyBudget()

  const apiKey = process.env.APOLLO_API_KEY
  if (!apiKey) return []

  const start = Date.now()
  let success = true
  let errorCode: string | undefined

  try {
    const body: Record<string, any> = {
      per_page: Math.min(limit, 25),
      page: 1,
    }

    if (params.industry?.length) {
      body.q_organization_keyword_tags = params.industry
    }
    if (params.jobTitles?.length) {
      body.person_titles = params.jobTitles
    }
    if (params.country?.length) {
      body.person_locations = params.country.map((c) => countryName(c))
      body.organization_locations = params.country.map((c) => countryName(c))
    }
    if (params.companySize?.length) {
      body.organization_num_employees_ranges = params.companySize
    }

    const res = await fetch(`${APOLLO_BASE}/mixed_people/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache', 'x-api-key': apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })

    if (!res.ok) {
      success = false
      errorCode = `HTTP_${res.status}`
      return []
    }

    const data = await res.json()
    const people: Record<string, unknown>[] = data.people ?? []

    return people.slice(0, limit).map((p) => ({
      company_name: (p.organization?.name as string) ?? 'Unknown',
      company_domain: (p.organization?.website_url as string)?.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      company_linkedin: p.organization?.linkedin_url as string | undefined,
      company_industry: params.industry[0],
      company_country: params.country[0],
      company_size: sizeRange(p.organization?.estimated_num_employees as number),
      person_name: `${p.first_name ?? ''} ${p.last_name ?? ''}`.trim(),
      person_title: p.title as string | undefined,
      person_email: p.email as string | undefined,
      source: 'apollo',
      source_url: p.linkedin_url as string | undefined,
    }))
  } catch (err) {
    success = false
    errorCode = (err as Error).message
    return []
  } finally {
    await logApiCost({
      apiName: 'apollo',
      endpoint: 'mixed-people-search',
      creditsUsed: 0,
      costUsd: COST_PER_CALL,
      userId,
      cacheHit: false,
      responseTimeMs: Date.now() - start,
      success,
      errorCode,
    })
  }
}

// Finds decision-makers at a specific company by domain + job titles.
// Replaces Proxycurl's searchLinkedInByCompany (Proxycurl shut down July 2025).
export async function searchPeopleByCompany(
  companyDomain: string,
  jobTitles: string[],
  userId: string,
  limit = 1,
): Promise<ApolloContact[]> {
  await checkDailyBudget()

  const apiKey = process.env.APOLLO_API_KEY
  if (!apiKey) return []

  const start = Date.now()
  let success = true
  let errorCode: string | undefined

  try {
    const body: Record<string, any> = {
      q_organization_domains: [companyDomain],
      per_page: Math.min(limit, 5),
      page: 1,
    }
    if (jobTitles?.length) {
      body.person_titles = jobTitles
    }

    const res = await fetch(`${APOLLO_BASE}/mixed_people/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache', 'x-api-key': apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })

    if (!res.ok) {
      success = false
      errorCode = `HTTP_${res.status}`
      return []
    }

    const data = await res.json()
    const people: Record<string, unknown>[] = data.people ?? []

    return people.slice(0, limit).map((p) => ({
      person_name: `${p.first_name ?? ''} ${p.last_name ?? ''}`.trim(),
      person_title: p.title as string | undefined,
      person_email: p.email as string | undefined,
      company_name: (p.organization as Record<string, unknown>)?.name as string ?? '',
      company_domain: ((p.organization as Record<string, unknown>)?.website_url as string)
        ?.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      company_linkedin: (p.organization as Record<string, unknown>)?.linkedin_url as string | undefined,
    }))
  } catch (err) {
    success = false
    errorCode = (err as Error).message
    return []
  } finally {
    await logApiCost({
      apiName: 'apollo',
      endpoint: 'people-by-company',
      creditsUsed: 1,
      costUsd: COST_PER_CALL,
      userId,
      cacheHit: false,
      responseTimeMs: Date.now() - start,
      success,
      errorCode,
    })
  }
}

// people/match requires Apollo paid plan — not available on free tier (75 credits/month).
// Use Hunter.io for email-based enrichment instead.
export async function enrichContactByEmail(
  _email: string,
  _userId: string,
): Promise<ApolloContact | null> {
  return null
}

function countryName(code: string): string {
  const names: Record<string, string> = {
    US: 'United States', GB: 'United Kingdom', DE: 'Germany', FR: 'France',
    AE: 'UAE', SA: 'Saudi Arabia', AU: 'Australia', CA: 'Canada',
    NL: 'Netherlands', BE: 'Belgium',
  }
  return names[code] ?? code
}

function sizeRange(n?: number): string | undefined {
  if (!n) return undefined
  if (n <= 10) return '1-10'
  if (n <= 50) return '11-50'
  if (n <= 200) return '51-200'
  if (n <= 500) return '201-500'
  return '500+'
}
