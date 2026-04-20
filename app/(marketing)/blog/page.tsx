import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Clock } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Blog | LeadHive — B2B Lead Generation Tips & Guides',
  description:
    'Guides, tips, and strategies for B2B lead generation, cold outreach, and export sales. Written for manufacturers and exporters.',
  alternates: { canonical: '/blog' },
}

const POSTS = [
  {
    slug: 'how-to-find-procurement-managers',
    title: 'How to Find Procurement Managers at European Factories (2025 Guide)',
    excerpt:
      'A step-by-step guide to identifying and reaching purchasing decision-makers at manufacturing plants in Germany, Poland, and the Netherlands.',
    date: '2025-03-15',
    readTime: '8 min read',
    category: 'Lead Generation',
  },
  {
    slug: 'cold-email-for-exporters',
    title: 'Cold Email Templates That Work for B2B Exporters',
    excerpt:
      'Real templates used by LeadHive customers to book meetings with hotel procurement managers, factory buyers, and distribution directors.',
    date: '2025-03-08',
    readTime: '6 min read',
    category: 'Outreach',
  },
  {
    slug: 'zoominf-vs-apollo-vs-leadhive',
    title: 'ZoomInfo vs Apollo vs LeadHive: Which Is Right for Exporters?',
    excerpt:
      'A head-to-head comparison of the three most popular B2B lead tools for manufacturers and exporters in 2025.',
    date: '2025-02-22',
    readTime: '10 min read',
    category: 'Comparison',
  },
  {
    slug: 'linkedin-for-b2b-leads',
    title: 'How to Use LinkedIn to Find B2B Leads (Without Premium)',
    excerpt:
      'A practical guide to searching LinkedIn for procurement managers and decision-makers, combined with verified email data from Hunter.io.',
    date: '2025-02-10',
    readTime: '7 min read',
    category: 'Lead Generation',
  },
]

const CATEGORY_COLORS: Record<string, string> = {
  'Lead Generation': 'bg-blue-500/10 text-blue-600',
  'Outreach': 'bg-green-500/10 text-green-600',
  'Comparison': 'bg-purple-500/10 text-purple-600',
}

export default function BlogPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Blog</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            B2B lead generation, explained
          </h1>
          <p className="text-lg text-muted-foreground">
            Guides and strategies for manufacturers, exporters, and B2B sales teams.
          </p>
        </div>

        {/* Post list */}
        <div className="space-y-6">
          {POSTS.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-border bg-card p-6 hover:border-primary/40 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[post.category] ?? 'bg-muted text-muted-foreground'}`}
                    >
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{post.excerpt}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0 mt-1 transition-colors" />
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                {new Date(post.date).toLocaleDateString('en-GB', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </article>
          ))}
        </div>

        {/* Coming soon notice */}
        <div className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted-foreground">
            More articles coming soon.{' '}
            <Link href="/register" className="text-primary hover:underline font-medium">
              Sign up free
            </Link>{' '}
            to get notified.
          </p>
        </div>
      </div>
    </div>
  )
}
