// SINGLE SOURCE OF TRUTH for all plan limits, credit costs, and feature flags.
// Any change MUST be logged in DECISIONS_LOG.md.

export const CREDIT_COSTS = {
  baseLead: 1,
  deepResearch: 1,
} as const

export function calculateSearchCost(p: {
  leadsCount: number
  researchMode?: boolean
}): number {
  let perLead = CREDIT_COSTS.baseLead
  if (p.researchMode) perLead += CREDIT_COSTS.deepResearch
  return p.leadsCount * perLead
}

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    credits: 30,
    monthlyReset: false,
    maxLeadsPerSearch: 10,
    maxSavedLists: 1,
    maxExportsPerMonth: 0,
    canVerifyEmails: false,
    canUseLinkedIn: false,
    canExportCSV: false,
    canExportExcel: false,
    canAccessAPI: false,
    canWhiteLabel: false,
    teamSeats: 1,
    sources: ['google'] as string[],
    supportLevel: 'community',
    apiCostBudget: 1.50,
  },
  starter: {
    name: 'Starter',
    price: 39,
    credits: 400,
    monthlyReset: true,
    maxLeadsPerSearch: 25,
    maxSavedLists: 5,
    maxExportsPerMonth: 10,
    canVerifyEmails: true,
    canUseLinkedIn: false,
    canExportCSV: true,
    canExportExcel: false,
    canAccessAPI: false,
    canWhiteLabel: false,
    teamSeats: 2,
    sources: ['google', 'directory'] as string[],
    supportLevel: 'email',
    apiCostBudget: 20,
  },
  growth: {
    name: 'Growth',
    price: 89,
    credits: 1200,
    monthlyReset: true,
    maxLeadsPerSearch: 50,
    maxSavedLists: 20,
    maxExportsPerMonth: 50,
    canVerifyEmails: true,
    canUseLinkedIn: true,
    canExportCSV: true,
    canExportExcel: true,
    canAccessAPI: false,
    canWhiteLabel: false,
    teamSeats: 5,
    sources: ['google', 'directory', 'linkedin', 'website'] as string[],
    supportLevel: 'email',
    apiCostBudget: 50,
  },
  pro: {
    name: 'Pro',
    price: 179,
    credits: 3000,
    monthlyReset: true,
    maxLeadsPerSearch: 100,
    maxSavedLists: -1,
    maxExportsPerMonth: -1,
    canVerifyEmails: true,
    canUseLinkedIn: true,
    canExportCSV: true,
    canExportExcel: true,
    canAccessAPI: true,
    canWhiteLabel: false,
    teamSeats: 10,
    sources: ['google', 'directory', 'linkedin', 'website'] as string[],
    supportLevel: 'priority',
    apiCostBudget: 120,
  },
  business: {
    name: 'Business',
    price: 349,
    credits: 8000,
    monthlyReset: true,
    maxLeadsPerSearch: 250,
    maxSavedLists: -1,
    maxExportsPerMonth: -1,
    canVerifyEmails: true,
    canUseLinkedIn: true,
    canExportCSV: true,
    canExportExcel: true,
    canAccessAPI: true,
    canWhiteLabel: true,
    teamSeats: -1,
    sources: ['google', 'directory', 'linkedin', 'website'] as string[],
    supportLevel: 'dedicated',
    apiCostBudget: 300,
  },
} as const

export type PlanName = keyof typeof PLANS

export const CREDIT_PACKS = [
  { id: 'mini',  name: 'Mini',  credits: 100,  price: 7  },
  { id: 'boost', name: 'Boost', credits: 300,  price: 18 },
  { id: 'power', name: 'Power', credits: 800,  price: 42 },
  { id: 'max',   name: 'Max',   credits: 2000, price: 89 },
] as const
