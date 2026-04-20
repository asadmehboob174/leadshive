export interface Industry {
  slug: string
  name: string
  description: string
  keyRoles: string[]
  topCountries: string[]
  searchVolume: 'high' | 'medium' | 'low'
}

export const INDUSTRIES: readonly Industry[] = [
  {
    slug: 'manufacturing-factories',
    name: 'Manufacturing & Factories',
    description:
      'Find procurement managers and supply chain directors at factories and manufacturing plants worldwide.',
    keyRoles: ['Procurement Manager', 'Purchasing Director', 'Supply Chain Manager', 'Operations Director'],
    topCountries: ['Germany', 'China', 'USA', 'Turkey', 'UAE', 'Pakistan'],
    searchVolume: 'high',
  },
  {
    slug: 'cleaning-companies',
    name: 'Cleaning Companies',
    description:
      'Connect with facility managers and operations directors at commercial and industrial cleaning companies.',
    keyRoles: ['Operations Director', 'Facility Manager', 'Business Development Manager', 'Contract Manager'],
    topCountries: ['UK', 'Germany', 'USA', 'Australia', 'Canada'],
    searchVolume: 'high',
  },
  {
    slug: 'hospitality-hotels',
    name: 'Hospitality & Hotels',
    description:
      'Reach purchasing managers and procurement heads at hotel chains, resorts, and hospitality groups.',
    keyRoles: ['Purchasing Manager', 'F&B Director', 'Procurement Head', 'General Manager'],
    topCountries: ['UAE', 'UK', 'USA', 'France', 'Spain'],
    searchVolume: 'high',
  },
  {
    slug: 'food-beverage',
    name: 'Food & Beverage',
    description:
      'Find buyers and sourcing managers at food manufacturers, distributors, and beverage companies.',
    keyRoles: ['Sourcing Manager', 'Category Buyer', 'Supply Chain Director', 'Quality Manager'],
    topCountries: ['USA', 'UK', 'Germany', 'France', 'Netherlands'],
    searchVolume: 'high',
  },
  {
    slug: 'construction-contractors',
    name: 'Construction & Contractors',
    description:
      'Connect with project managers and procurement officers at construction and contracting companies.',
    keyRoles: ['Project Manager', 'Procurement Officer', 'Site Manager', 'Quantity Surveyor'],
    topCountries: ['UAE', 'Saudi Arabia', 'UK', 'USA', 'Australia'],
    searchVolume: 'medium',
  },
  {
    slug: 'healthcare-facilities',
    name: 'Healthcare & Hospitals',
    description:
      'Find procurement managers and supply chain heads at hospitals, clinics, and healthcare providers.',
    keyRoles: ['Procurement Manager', 'Supply Chain Director', 'Hospital Administrator', 'Materials Manager'],
    topCountries: ['USA', 'UK', 'Germany', 'Saudi Arabia', 'UAE'],
    searchVolume: 'medium',
  },
  {
    slug: 'logistics-shipping',
    name: 'Logistics & Shipping',
    description:
      'Reach operations managers and business development heads at logistics, freight, and shipping companies.',
    keyRoles: ['Operations Manager', 'Business Development Director', 'Fleet Manager', 'Logistics Director'],
    topCountries: ['Singapore', 'UAE', 'Germany', 'Netherlands', 'USA'],
    searchVolume: 'medium',
  },
  {
    slug: 'textile-apparel',
    name: 'Textile & Apparel',
    description:
      'Connect with sourcing directors and merchandise buyers at textile manufacturers and fashion brands.',
    keyRoles: ['Sourcing Director', 'Merchandise Buyer', 'Production Manager', 'Supply Chain Manager'],
    topCountries: ['Bangladesh', 'Turkey', 'India', 'UK', 'USA'],
    searchVolume: 'medium',
  },
  {
    slug: 'chemical-companies',
    name: 'Chemical Companies',
    description:
      'Find technical buyers and procurement managers at chemical manufacturers, distributors, and traders.',
    keyRoles: ['Technical Buyer', 'Procurement Manager', 'R&D Director', 'Sales Director'],
    topCountries: ['Germany', 'China', 'USA', 'Netherlands', 'Belgium'],
    searchVolume: 'medium',
  },
  {
    slug: 'agriculture-agribusiness',
    name: 'Agriculture & Agribusiness',
    description:
      'Reach export managers and procurement heads at agricultural exporters, importers, and agribusinesses.',
    keyRoles: ['Export Manager', 'Procurement Head', 'Agribusiness Director', 'Supply Chain Manager'],
    topCountries: ['USA', 'Brazil', 'Australia', 'Netherlands', 'India'],
    searchVolume: 'low',
  },
  {
    slug: 'oil-gas-energy',
    name: 'Oil, Gas & Energy',
    description:
      'Connect with procurement officers and supply chain managers in upstream, midstream, and downstream energy.',
    keyRoles: ['Procurement Officer', 'Supply Chain Manager', 'Project Manager', 'Technical Manager'],
    topCountries: ['Saudi Arabia', 'UAE', 'USA', 'Norway', 'UK'],
    searchVolume: 'low',
  },
  {
    slug: 'electronics-technology',
    name: 'Electronics & Technology',
    description:
      'Find component buyers and sourcing managers at electronics manufacturers and technology companies.',
    keyRoles: ['Component Buyer', 'Sourcing Manager', 'Supply Chain Director', 'Operations Manager'],
    topCountries: ['China', 'South Korea', 'Taiwan', 'USA', 'Germany'],
    searchVolume: 'medium',
  },
]

export const INDUSTRY_SLUGS = INDUSTRIES.map((i) => i.slug)
