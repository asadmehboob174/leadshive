import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'https://leadhive.com'

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard/',
        '/search/',
        '/leads/',
        '/history/',
        '/credits/',
        '/settings/',
        '/admin/',
        '/api/',
        '/white-label/',
      ],
    },
    sitemap: `${base}/sitemap.xml`,
  }
}
