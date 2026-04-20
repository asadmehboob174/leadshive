import { checkDailyBudget, logApiCost } from '@/lib/safety/circuit-breaker'

const PROSPEO_BASE = 'https://api.prospeo.io'
const COST_PER_CALL = 0.039 // Prospeo cost per valid email

export type ProspeoResult = {
  person_email: string
  email_status: 'VALID' | 'CATCH_ALL' | 'INVALID'
  person_name: string
  person_title: string
  company_name: string
  company_domain: string
}

// Finds a verified email from a LinkedIn profile URL
export async function findEmailByLinkedIn(
  linkedinUrl: string,
  userId: string,
): Promise<ProspeoResult | null> {
  await checkDailyBudget()

  const apiKey = process.env.PROSPEO_API_KEY
  if (!apiKey) return null

  const start = Date.now()
  let success = true
  let errorCode: string | undefined

  try {
    const res = await fetch(`${PROSPEO_BASE}/linkedin-email-finder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-KEY': apiKey,
      },
      body: JSON.stringify({ url: linkedinUrl }),
    })

    if (!res.ok) {
      success = false
      errorCode = `HTTP_${res.status}`
      return null
    }

    const data = await res.json()
    
    // Prospeo returns data in response.email
    if (!data.response?.email) return null

    return {
      person_email: data.response.email.email,
      email_status: data.response.email.email_status, // VALID, CATCH_ALL
      person_name: data.response.full_name,
      person_title: data.response.job_title,
      company_name: data.response.company?.name ?? '',
      company_domain: data.response.company?.website ?? '',
    }
  } catch (err) {
    success = false
    errorCode = (err as Error).message
    return null
  } finally {
    await logApiCost({
      apiName: 'prospeo',
      endpoint: 'linkedin-finder',
      creditsUsed: success ? 1 : 0, // Prospeo only charges for valid emails
      costUsd: COST_PER_CALL,
      userId,
      cacheHit: false,
      responseTimeMs: Date.now() - start,
      success,
      errorCode,
    })
  }
}
