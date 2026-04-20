export type Lead = {
  company_name: string
  company_domain?: string
  company_website?: string
  company_linkedin?: string
  company_size?: string
  company_industry?: string
  company_country?: string
  company_city?: string
  company_description?: string
  person_name?: string
  person_title?: string
  person_linkedin?: string
  person_email?: string
  email_verified?: boolean
  email_status?: string
  email_confidence?: number
  hunter_searched?: boolean  // true when Hunter.io was queried but found no matching contact
  email_title_matched?: boolean  // false when email is a best-effort fallback (no title match)
  source?: string
  source_url?: string
}

export type SearchResponse = {
  leads: Lead[]
  creditsUsed: number
  creditsRemaining: number
  fromCache: boolean
  totalFound: number
}

export type EmailFindResponse = {
  person_name: string
  person_title: string
  person_email: string
  email_confidence: number
  creditsUsed: number
  creditsRemaining: number
}
