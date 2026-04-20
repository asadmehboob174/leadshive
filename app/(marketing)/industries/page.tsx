import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { INDUSTRIES } from '@/config/industries'

export const metadata: Metadata = {
  title: 'B2B Lead Generation by Industry | LeadHive',
  description:
    'Find verified B2B leads in manufacturing, cleaning, hospitality, food & beverage, construction, healthcare, and 6 more industries. Pre-built search templates for each sector.',
  alternates: { canonical: '/industries' },
}

const INDUSTRY_ICONS: Record<string, string> = {
  'manufacturing-factories': '🏭',
  'cleaning-companies': '🧹',
  'hospitality-hotels': '🏨',
  'food-beverage': '🍽️',
  'construction-contractors': '🏗️',
  'healthcare-facilities': '🏥',
  'logistics-shipping': '🚢',
  'textile-apparel': '👗',
  'chemical-companies': '⚗️',
  'agriculture-agribusiness': '🌾',
  'oil-gas-energy': '⚡',
  'electronics-technology': '💻',
}

export default function IndustriesPage() {
  const high = INDUSTRIES.filter((i) => i.searchVolume === 'high')
  const medium = INDUSTRIES.filter((i) => i.searchVolume === 'medium')
  const low = INDUSTRIES.filter((i) => i.searchVolume === 'low')

  const groups = [
    { label: 'Top Industries', industries: high },
    { label: 'Growing Markets', industries: medium },
    { label: 'Niche Sectors', industries: low },
  ]

  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">All Industries</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground">
            Find leads in any B2B industry
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Pre-built search templates with the right job titles, countries, and filters for each sector.
            Start free with 30 credits — no credit card required.
          </p>
        </div>

        {/* Industry groups */}
        {groups.map((group) => (
          <section key={group.label} className="mb-14">
            <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-3">
              {group.label}
              <span className="text-sm font-normal text-muted-foreground">({group.industries.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.industries.map((industry) => (
                <Link
                  key={industry.slug}
                  href={`/industries/${industry.slug}`}
                  className="group rounded-2xl border border-border bg-card p-6 hover:border-primary hover:shadow-lg hover:shadow-primary/5 transition-all duration-200"
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl shrink-0" aria-hidden>
                      {INDUSTRY_ICONS[industry.slug] ?? '🏢'}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                        {industry.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {industry.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {industry.keyRoles.slice(0, 2).map((role) => (
                          <span
                            key={role}
                            className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs text-primary font-medium">
                    Explore industry <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {/* CTA */}
        <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Don&apos;t see your industry?</h2>
          <p className="text-muted-foreground mb-6">
            LeadHive&apos;s search works for any B2B sector. Set your own filters and find leads in any niche.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Start Free — 30 Credits <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
