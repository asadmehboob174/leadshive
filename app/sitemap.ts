import type { MetadataRoute } from 'next'
import { INDUSTRIES } from '@/config/industries'

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://leadhive.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const statics: MetadataRoute.Sitemap = [
    { url: BASE,              lastModified: new Date(), priority: 1,   changeFrequency: 'weekly' },
    { url: `${BASE}/pricing`, lastModified: new Date(), priority: 0.9, changeFrequency: 'monthly' },
    { url: `${BASE}/blog`,    lastModified: new Date(), priority: 0.8, changeFrequency: 'weekly' },
    { url: `${BASE}/login`,   lastModified: new Date(), priority: 0.5, changeFrequency: 'yearly' },
    { url: `${BASE}/register`,lastModified: new Date(), priority: 0.7, changeFrequency: 'yearly' },
  ]

  const industries: MetadataRoute.Sitemap = INDUSTRIES.map((i) => ({
    url: `${BASE}/industries/${i.slug}`,
    lastModified: new Date(),
    priority: 0.8,
    changeFrequency: 'monthly' as const,
  }))

  return [...statics, ...industries]
}
