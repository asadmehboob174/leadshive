import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { Hero } from '@/components/marketing/hero'
import { Features } from '@/components/marketing/features'
import { Testimonials } from '@/components/marketing/testimonials'
import { FAQ } from '@/components/marketing/faq'
import { PricingCards } from '@/components/marketing/pricing-cards'
import { AnnouncementBanner } from '@/components/marketing/announcement-banner'
import { SoftwareAppSchema, OrganizationSchema } from '@/components/seo/structured-data'
import { buttonVariants } from '@/components/ui/button'
import { INDUSTRIES } from '@/config/industries'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const INDUSTRY_ICONS: Record<string, string> = {
  'manufacturing-factories': '🏭',
  'cleaning-companies': '🧹',
  'hospitality-hotels': '🏨',
  'food-beverage': '🍽️',
  'construction-contractors': '🏗️',
  'healthcare-facilities': '🏥',
}

export const metadata: Metadata = {
  title: 'LeadHive — B2B Lead Generation for Manufacturers & Exporters',
  description:
    'Find verified procurement managers, purchasing directors, and decision-makers at factories, hotels, and cleaning companies. 30 free credits. No credit card.',
  openGraph: {
    title: 'LeadHive — B2B Lead Generation for Manufacturers & Exporters',
    description:
      'Find verified B2B leads — procurement managers, purchasing directors, and decision-makers — at a fraction of the cost of ZoomInfo or Apollo.',
    images: [{ url: '/og-image.png' }],
  },
  alternates: { canonical: '/' },
}

export default async function LandingPage() {
  const session = await auth()
  if (session?.user) redirect('/dashboard')

  const featuredIndustries = INDUSTRIES.filter((i) => i.searchVolume === 'high').slice(0, 6)

  return (
    <>
      <SoftwareAppSchema />
      <OrganizationSchema />

      <AnnouncementBanner />
      <Navbar isAuthenticated={false} />

      <main>
        {/* Hero */}
        <Hero />

        {/* Features + How it works */}
        <Features />

        {/* Industries section */}
        <section className="py-20 sm:py-28 bg-muted/30" id="industries">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Industries</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                Find leads in any B2B industry
              </h2>
              <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
                Pre-built search templates for the most-searched B2B industries.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredIndustries.map((industry) => (
                <Link
                  key={industry.slug}
                  href={`/industries/${industry.slug}`}
                  className="group rounded-2xl border border-border bg-card p-5 hover:border-primary hover:shadow-lg hover:shadow-primary/5 transition-all duration-200"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl shrink-0" aria-hidden>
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
                  <div className="mt-3 flex items-center gap-1 text-xs text-primary font-medium">
                    Explore <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link href="/industries" className={cn(buttonVariants({ variant: 'outline' }), 'gap-2')}>
                View all 12 industries <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Pricing preview */}
        <section className="py-20 sm:py-28 bg-background" id="pricing">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Pricing</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                Simple, transparent pricing
              </h2>
              <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
                Start free. Pay per credit, not per seat. No annual lock-in.
              </p>
            </div>
            <PricingCards variant="compact" />
            <div className="mt-8 text-center">
              <Link href="/pricing" className={cn(buttonVariants({ variant: 'outline' }), 'gap-2')}>
                See full plan comparison <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <Testimonials />

        {/* FAQ */}
        <FAQ />

        {/* Final CTA */}
        <section className="relative py-24 sm:py-32 bg-primary text-primary-foreground overflow-hidden">
          {/* Grid overlay */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: [
                'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)',
                'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: '60px 60px',
            }}
          />
          {/* Radial fade */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, transparent 30%, oklch(0.493 0.252 292.6) 100%)' }}
          />
          {/* Sparkle stars */}
          <svg aria-hidden className="absolute top-[20%] left-[15%] w-7 h-7 text-white/30 hidden lg:block" viewBox="0 0 32 32" fill="currentColor">
            <path d="M16 1 C16.6 9 22 13 31 16 C22 19 16.6 23 16 31 C15.4 23 10 19 1 16 C10 13 15.4 9 16 1Z" />
          </svg>
          <svg aria-hidden className="absolute bottom-[25%] right-[12%] w-5 h-5 text-white/20 hidden lg:block" viewBox="0 0 32 32" fill="currentColor">
            <path d="M16 1 C16.6 9 22 13 31 16 C22 19 16.6 23 16 31 C15.4 23 10 19 1 16 C10 13 15.4 9 16 1Z" />
          </svg>

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm font-semibold text-primary-foreground/60 uppercase tracking-widest mb-4">Get started</p>
            <h2 className="text-4xl sm:text-5xl font-bold mb-5 leading-tight">
              Ready to fill your pipeline?
            </h2>
            <p className="text-lg text-primary-foreground/75 mb-10 max-w-xl mx-auto leading-relaxed">
              30 free credits. No credit card required. Find your first verified lead in under 2 minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'gap-2 text-base px-8 shadow-lg shadow-black/20')}
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'gap-2 text-base px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10',
                )}
              >
                View Pricing
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
