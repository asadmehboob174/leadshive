import type { Lead } from '@/types/lead'

// Minimum RAW score a company must achieve to be kept in results.
// Raw score = sum of keyword hits (core = 3pts, related = 1pt).
// Threshold of 3 = one core keyword match. DISQUALIFY_PATTERNS and
// AGGREGATOR_DOMAIN_PATTERNS do the heavy lifting to reject non-companies,
// so we can accept minimal signal from real sites with sparse meta descriptions.
const MIN_RAW_SCORE = 3

// Per-industry keyword sets. Two tiers:
//   core    → strong signal, 3 points each
//   related → supporting signal, 1 point each
const INDUSTRY_KEYWORDS: Record<string, { core: string[]; related: string[] }> = {
  'Cleaning Services': {
    core: [
      // English
      'cleaning', 'cleaner', 'clean',
      'janitorial', 'housekeeping', 'sanitiz', 'disinfect',
      'facility management', 'facilities management',
      // French
      'nettoyage', 'nettoyant', 'nettoyeur', 'propreté', 'proprete',
      'multiservice', 'facility',
      // German
      'reinigung', 'reiniger', 'gebäudereinigung',
      // Spanish / Italian
      'limpieza', 'pulizie', 'pulizia',
    ],
    related: [
      'hygiene', 'maintenance', 'office', 'commercial', 'contract',
      'industrial', 'building', 'floor', 'window', 'carpet',
      'waste', 'pest', 'spotless',
      // French related
      'propre', 'désinfection', 'entretien', 'ménage', 'sanitaire',
      'environnement', 'écologique', 'écologie',
      // German related
      'sauber', 'hygiene', 'desinfektion',
    ],
  },
  'Hospitality & Hotels': {
    core: [
      'hotel', 'resort', 'hospitality', 'accommodation', 'motel', 'inn', 'lodge',
      // French
      'hôtel', 'hotellerie', 'hôtellerie', 'hébergement',
      // German
      'hotel', 'unterkunft', 'gastgewerbe',
    ],
    related: ['restaurant', 'spa', 'conference', 'banquet', 'reception', 'concierge',
      'séminaire', 'conférence',
    ],
  },
  'Manufacturing': {
    core: [
      'manufacturing', 'manufacturer', 'factory', 'production', 'fabricat',
      // French
      'fabrication', 'manufacture', 'usine', 'industrie',
      // German
      'hersteller', 'fertigung', 'produktion',
    ],
    related: ['industrial', 'assembly', 'plant', 'machining', 'processing', 'supply chain',
      'industriel', 'assemblage',
    ],
  },
  'Healthcare & Medical': {
    core: [
      'healthcare', 'medical', 'clinic', 'hospital', 'health', 'pharmaceutical',
      // French
      'santé', 'sante', 'clinique', 'médical', 'medical', 'hôpital', 'hopital', 'ehpad',
      // German
      'gesundheit', 'klinik', 'krankenhaus',
    ],
    related: ['patient', 'care', 'therapy', 'diagnostic', 'nursing', 'laboratory',
      'soins', 'thérapie',
    ],
  },
  'Construction': {
    core: [
      'construction', 'contractor', 'builder', 'civil engineering', 'fit out',
      // French
      'bâtiment', 'batiment', 'travaux', 'btp', 'maçonnerie',
      // German
      'bauunternehmen', 'bau', 'tiefbau',
    ],
    related: ['building', 'renovation', 'structural', 'project management', 'infrastructure'],
  },
  'Retail': {
    core: ['retail', 'supermarket', 'department store', 'chain store', 'shop'],
    related: ['merchandise', 'inventory', 'consumer', 'franchise', 'ecommerce'],
  },
  'Logistics & Warehousing': {
    core: ['logistics', 'warehousing', 'warehouse', 'distribution', 'freight', 'shipping'],
    related: ['supply chain', 'transport', 'delivery', 'fulfilment', 'inventory'],
  },
  'Education': {
    core: ['school', 'university', 'college', 'academy', 'education', 'institute'],
    related: ['student', 'campus', 'learning', 'training', 'curriculum', 'faculty'],
  },
  'Real Estate': {
    core: [
      'real estate', 'property management', 'commercial property', 'property developer',
      'estate agent', 'estate agency', 'property group', 'reit', 'asset management',
      // French
      'immobilier', 'promoteur immobilier', 'gestionnaire immobilier', 'société immobilière',
      // German
      'immobilien', 'immobiliengesellschaft', 'hausverwaltung',
    ],
    related: ['landlord', 'tenant', 'lease', 'portfolio', 'facilities', 'building', 'office space'],
  },
  'Food & Beverage': {
    core: [
      'food manufacturer', 'food production', 'beverage', 'catering', 'food group',
      'fmcg', 'food processing',
    ],
    related: ['ingredients', 'packaging', 'supply chain', 'distribution', 'restaurant', 'hotel'],
  },
  'IT Services': {
    core: [
      'it services', 'managed services', 'software', 'technology solutions', 'it consultancy',
      'cloud services', 'cybersecurity', 'digital transformation',
    ],
    related: ['infrastructure', 'support', 'network', 'data', 'enterprise', 'saas'],
  },
}

// Domain-name fragments that signal aggregator/directory sites.
// Checked against company_domain before scoring — disqualified immediately.
const AGGREGATOR_DOMAIN_PATTERNS = [
  /director(y|ies)/i,
  /listing/i,
  /\btop\d*\b/i,
  /compare/i,
  /\bfinder\b/i,
  /\bsearch\b/i,
  /\bindex\b/i,
  /portal/i,
  /\bguide\b/i,
  /supplier/i,
  /marketplace/i,
  /aggregat/i,
  /\breviews?\b/i,
]

// Industry-level cross-exclusion: if the company text strongly signals a DIFFERENT industry,
// reject it even if it incidentally scores for the target industry.
// Example: IHG (hotel chain) mentions "employee health" but is NOT a healthcare company.
const CROSS_INDUSTRY_EXCLUSIONS: Record<string, string[]> = {
  'Healthcare & Medical': ['hotel', 'resort', 'hospitality', 'airline', 'aviation', 'hôtel'],
  // Cleaning companies routinely serve hotels/hospitals — only exclude on name+domain, not description.
  // "hotel", "resort", "hospital" removed: cleaning firms list these as client sectors.
  'Cleaning Services':    ['software', 'technology', 'fintech', 'bank', 'insurance'],
  'Construction':         ['software', 'technology', 'bank', 'insurance'],
}

// Text patterns that indicate the page is NOT a real company
// (directory listings, news articles, aggregator pages)
const DISQUALIFY_PATTERNS = [
  // aggregator / list pages
  /top \d+ (companies|providers|cleaning|hotels)/i,
  /best \d+ (companies|providers|cleaning|hotels)/i,
  /list of (companies|providers|suppliers)/i,
  /\b(directory|directories)\b/i,
  /find (a |your )?(cleaner|hotel|contractor|supplier|company)/i,
  /compare (companies|providers|quotes|prices|services)/i,
  /\d+ (companies|providers|results|suppliers) (in|found)/i,
  /browse (companies|providers|suppliers)/i,
  /submit (your business|a listing)/i,
  /get (free )?quotes/i,
  /verified (suppliers|vendors|companies)/i,
  // market research / industry report pages
  /market (size|report|research|analysis|forecast)/i,
  /industry report/i,
  /\$\d+(\.\d+)? (billion|million) (by|in) \d{4}/i,
  // job boards leaking through
  /\bjobs?\b.*\bvacancy\b/i,
  /\brecruit(ment|ing)\b/i,
  /\bstaffing (agency|firm|company)\b/i,
  /\btalent (acquisition|agency|solutions)\b/i,
  /\b(apply now|apply for this job|job description|job listing)\b/i,
  /\b(we are hiring|we're hiring|now hiring|join our team)\b/i,
  /\bjob (board|portal|aggregator)\b/i,
]

export function scoreRelevance(company: Lead, industryName: string): number {
  const keywords = INDUSTRY_KEYWORDS[industryName]
  if (!keywords) return 999  // unknown industry — let through

  // Disqualify aggregator domains by domain name alone (fastest check)
  if (company.company_domain && AGGREGATOR_DOMAIN_PATTERNS.some((p) => p.test(company.company_domain!))) {
    return 0
  }

  const text = [
    company.company_name,
    company.company_description,
    company.company_domain,
    company.source_url,
  ]
    .join(' ')
    .toLowerCase()

  // Disqualify aggregator/directory pages by content
  const combined = `${company.company_name} ${company.company_description}`
  if (DISQUALIFY_PATTERNS.some((p) => p.test(combined))) return 0

  // Cross-industry exclusion: checked against name+domain only, not description.
  // Descriptions routinely mention OTHER industries as client sectors served.
  const nameAndDomain = `${company.company_name ?? ''} ${company.company_domain ?? ''}`.toLowerCase()
  const exclusions = CROSS_INDUSTRY_EXCLUSIONS[industryName] ?? []
  if (exclusions.some((kw) => nameAndDomain.includes(kw.toLowerCase()))) return 0

  // Raw score: core = 3pts each, related = 1pt each.
  let score = 0
  for (const kw of keywords.core) {
    if (text.includes(kw.toLowerCase())) score += 3
  }
  for (const kw of keywords.related) {
    if (text.includes(kw.toLowerCase())) score += 1
  }
  return score
}

export function filterByRelevance(leads: Lead[], industryName: string): Lead[] {
  return leads
    .map((lead) => ({ lead, score: scoreRelevance(lead, industryName) }))
    .filter(({ score }) => score >= MIN_RAW_SCORE)  // must hit at least 1 core keyword
    .sort((a, b) => b.score - a.score)              // highest relevance first
    .map(({ lead }) => lead)
}
