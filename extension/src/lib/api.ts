const BASE_URL = process.env.PLASMO_PUBLIC_API_URL ?? 'https://app.leadhive.com'

async function apiFetch<T>(path: string, apiKey: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...(opts?.headers ?? {}),
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export type MeResponse = {
  credits: number
  plan: string
  recentSaves: Array<{
    id: string
    company_name: string
    person_name?: string
    person_title?: string
    person_email?: string
  }>
}

export async function fetchMe(apiKey: string): Promise<MeResponse> {
  return apiFetch<MeResponse>('/api/extension/me', apiKey)
}

export type SaveLeadPayload = {
  companyName: string
  companyDomain?: string
  companyWebsite?: string
  companyLinkedIn?: string
  companyIndustry?: string
  companyCountry?: string
  personName?: string
  personTitle?: string
  personLinkedIn?: string
  personEmail?: string
  source?: 'linkedin' | 'website' | 'google' | 'directory'
  sourceUrl?: string
  listName?: string
}

export type SaveLeadResponse = {
  success: boolean
  leadId?: string
  creditsUsed: number
  creditsRemaining: number
}

export async function saveLead(apiKey: string, payload: SaveLeadPayload): Promise<SaveLeadResponse> {
  return apiFetch<SaveLeadResponse>('/api/extension/save-lead', apiKey, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export type FindEmailResponse = {
  email?: string
  person_name?: string
  person_title?: string
  confidence?: number
  creditsUsed: number
  creditsRemaining: number
  fromCache?: boolean
}

export async function findEmail(
  apiKey: string,
  domain: string,
  jobTitles?: string[],
): Promise<FindEmailResponse> {
  return apiFetch<FindEmailResponse>('/api/extension/find-email', apiKey, {
    method: 'POST',
    body: JSON.stringify({ domain, jobTitles }),
  })
}
