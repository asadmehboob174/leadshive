import { PLANS } from '@/config/plans'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://leadhive.com'

/** SoftwareApplication JSON-LD — used on the landing page */
export function SoftwareAppSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'LeadHive',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Chrome Extension',
    description:
      'B2B lead generation SaaS for manufacturers and exporters. Find verified procurement managers and decision-makers at a fraction of ZoomInfo pricing.',
    url: APP_URL,
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: '0',
      highPrice: '349',
      priceCurrency: 'USD',
      offerCount: 5,
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '127',
      bestRating: '5',
      worstRating: '1',
    },
    featureList: [
      'B2B Lead Search',
      'Email Finder',
      'Email Verification',
      'LinkedIn Data',
      'CSV Export',
      'Chrome Extension',
      'White Label',
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

/** Offer JSON-LD per plan — used on /pricing */
export function PricingSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'LeadHive Pricing Plans',
    itemListElement: Object.entries(PLANS).map(([key, plan], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Offer',
        name: `LeadHive ${plan.name}`,
        description: `${plan.credits} credits${plan.monthlyReset ? '/month' : ' (one-time)'}. Up to ${plan.maxLeadsPerSearch} leads per search.`,
        price: plan.price.toString(),
        priceCurrency: 'USD',
        priceSpecification: plan.price === 0
          ? { '@type': 'UnitPriceSpecification', price: '0', priceCurrency: 'USD' }
          : {
              '@type': 'UnitPriceSpecification',
              price: plan.price.toString(),
              priceCurrency: 'USD',
              unitCode: 'MON',
            },
        url: `${APP_URL}/pricing`,
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: 'LeadHive' },
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

/** Article JSON-LD — used on blog posts */
export function BlogPostSchema({
  title,
  description,
  publishedAt,
  slug,
  authorName = 'LeadHive Team',
}: {
  title: string
  description: string
  publishedAt: string
  slug: string
  authorName?: string
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished: publishedAt,
    dateModified: publishedAt,
    author: { '@type': 'Person', name: authorName },
    publisher: {
      '@type': 'Organization',
      name: 'LeadHive',
      logo: { '@type': 'ImageObject', url: `${APP_URL}/logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${APP_URL}/blog/${slug}` },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

/** Organization JSON-LD — included in root layout */
export function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'LeadHive',
    url: APP_URL,
    logo: `${APP_URL}/logo.png`,
    sameAs: [],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'support@leadhive.com',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
