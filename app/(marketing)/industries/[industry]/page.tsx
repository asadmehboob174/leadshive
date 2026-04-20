import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, CheckCircle, Users, Globe } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { INDUSTRIES, INDUSTRY_SLUGS } from '@/config/industries'

interface Props {
  params: Promise<{ industry: string }>
}

// RULE SEO-4: statically generate all industry pages
export function generateStaticParams() {
  return INDUSTRY_SLUGS.map((slug) => ({ industry: slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { industry: slug } = await params
  const industry = INDUSTRIES.find((i) => i.slug === slug)
  if (!industry) return {}

  return {
    title: `Find B2B Leads in ${industry.name} | LeadHive`,
    description: `${industry.description} Verified emails, LinkedIn data, and decision-maker contacts. Start free — 30 credits, no card needed.`,
    openGraph: {
      title: `B2B Leads for ${industry.name} Companies | LeadHive`,
      description: industry.description,
      images: [{ url: '/og-image.png' }],
    },
    alternates: { canonical: `/industries/${slug}` },
  }
}

export default async function IndustryPage({ params }: Props) {
  const { industry: slug } = await params
  const industry = INDUSTRIES.find((i) => i.slug === slug)
  if (!industry) notFound()

  const otherIndustries = INDUSTRIES.filter((i) => i.slug !== slug).slice(0, 4)

  return (
    <div>
      {/* Hero */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-4">Industry Search</Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              B2B Leads for{' '}
              <span className="text-primary">{industry.name}</span> Companies
            </h1>
            <p className="text-lg text-muted-foreground mb-8">{industry.description}</p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/register"
                className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}
              >
                Search {industry.name} Leads <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/pricing" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                See Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key roles */}
      <section className="py-14 sm:py-20 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
                Decision-makers we find in {industry.name}
              </h2>
              <p className="text-muted-foreground mb-6">
                LeadHive searches Google, trade directories, and LinkedIn to find the exact people who control
                purchasing decisions — not just company names.
              </p>

              <ul className="space-y-3">
                {industry.keyRoles.map((role) => (
                  <li key={role} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                    <span className="text-foreground font-medium">{role}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Top countries targeted</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {industry.topCountries.map((country) => (
                    <Badge key={country} variant="secondary">{country}</Badge>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">What you get per lead</span>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {[
                    '✓ Company name, website, industry',
                    '✓ Decision-maker name & job title',
                    '✓ Verified email address',
                    '✓ LinkedIn profile (Growth+ plan)',
                    '✓ Company size & country',
                  ].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
                <p className="text-sm font-semibold text-foreground mb-1">
                  Typical cost for 50 leads in {industry.name}
                </p>
                <p className="text-2xl font-bold text-primary">150 credits</p>
                <p className="text-xs text-muted-foreground mt-1">
                  = 3 credits/lead · Starter plan: 400 credits/month
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-14 sm:py-20 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-center mb-10">
            Why LeadHive vs ZoomInfo / Apollo for {industry.name}?
          </h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-card">
                  <th className="text-left px-5 py-4 font-semibold text-foreground">Feature</th>
                  <th className="text-center px-4 py-4 font-semibold text-primary">LeadHive</th>
                  <th className="text-center px-4 py-4 font-semibold text-muted-foreground">ZoomInfo</th>
                  <th className="text-center px-4 py-4 font-semibold text-muted-foreground">Apollo</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Starting price', '$0 free', '$15,000/yr', '$49/mo'],
                  ['Pay-as-you-go', '✓ Yes', '✗ Annual only', '∼ Limited'],
                  ['Pakistani / MENA payments', '✓ Yes', '✗ No', '∼ Partial'],
                  ['Email verification included', '✓ Yes', '✓ Yes', '✓ Yes'],
                  ['LinkedIn enrichment', '✓ Growth+', '✓ Yes', '✓ Yes'],
                  ['Credit cost estimator', '✓ Yes', '✗ No', '✗ No'],
                  ['API access', '✓ Pro+', '✓ Enterprise', '✓ Paid'],
                ].map(([label, lh, zi, ap], i) => (
                  <tr key={label} className={i % 2 === 0 ? 'bg-background' : 'bg-card'}>
                    <td className="px-5 py-3 font-medium text-muted-foreground">{label}</td>
                    <td className="text-center px-4 py-3 text-primary font-medium">{lh}</td>
                    <td className="text-center px-4 py-3 text-muted-foreground">{zi}</td>
                    <td className="text-center px-4 py-3 text-muted-foreground">{ap}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            Start finding {industry.name} leads today
          </h2>
          <p className="text-primary-foreground/80 mb-6">
            30 free credits. No credit card required. Results in under 60 seconds.
          </p>
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'gap-2')}
          >
            Get 30 Free Credits <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Internal links to other industries (SEO) */}
      <section className="py-12 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-lg font-semibold text-foreground mb-5">Other industries on LeadHive</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {otherIndustries.map((ind) => (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className="rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                {ind.name}
              </Link>
            ))}
          </div>
          <Link
            href="/#industries"
            className="mt-4 inline-block text-sm text-primary hover:underline"
          >
            View all 12 industries →
          </Link>
        </div>
      </section>
    </div>
  )
}
