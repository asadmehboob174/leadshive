import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, X } from 'lucide-react'
import { PricingCards } from '@/components/marketing/pricing-cards'
import { PricingSchema } from '@/components/seo/structured-data'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PLANS, CREDIT_PACKS } from '@/config/plans'

export const metadata: Metadata = {
  title: 'Pricing — LeadHive B2B Lead Generation',
  description:
    'Simple, transparent pricing. Free plan with 30 credits. Paid plans from $39/month with monthly credit resets. No annual commitment.',
  openGraph: {
    title: 'Pricing — LeadHive',
    description: 'Free plan available. Paid plans from $39/month. Pay per lead, not per seat.',
    images: [{ url: '/og-image.png' }],
  },
  alternates: { canonical: '/pricing' },
}

const COMPARE_ROWS = [
  { label: 'Monthly credits',       free: '30 (lifetime)', starter: '400',   growth: '1,200', pro: '3,000',  business: '8,000' },
  { label: 'Credits reset monthly', free: false,            starter: true,    growth: true,    pro: true,     business: true },
  { label: 'Max leads / search',    free: '10',             starter: '25',    growth: '50',    pro: '100',    business: '250' },
  { label: 'Saved lists',           free: '1',              starter: '5',     growth: '20',    pro: '∞',      business: '∞' },
  { label: 'CSV export',            free: false,            starter: true,    growth: true,    pro: true,     business: true },
  { label: 'Email verification',    free: false,            starter: true,    growth: true,    pro: true,     business: true },
  { label: 'LinkedIn data',         free: false,            starter: false,   growth: true,    pro: true,     business: true },
  { label: 'Excel export',          free: false,            starter: false,   growth: true,    pro: true,     business: true },
  { label: 'Team seats',            free: '1',              starter: '2',     growth: '5',     pro: '10',     business: '∞' },
  { label: 'API access',            free: false,            starter: false,   growth: false,   pro: true,     business: true },
  { label: 'White-label branding',  free: false,            starter: false,   growth: false,   pro: false,    business: true },
  { label: 'Support',               free: 'Community',      starter: 'Email', growth: 'Email', pro: 'Priority', business: 'Dedicated' },
]

function Cell({ value }: { value: string | boolean }) {
  if (typeof value === 'boolean') {
    return value ? (
      <Check className="w-4 h-4 text-primary mx-auto" />
    ) : (
      <X className="w-4 h-4 text-muted-foreground/30 mx-auto" />
    )
  }
  return <span className="text-sm text-foreground">{value}</span>
}

export default function PricingPage() {
  return (
    <>
      <PricingSchema />

      {/* Header */}
      <section className="py-16 sm:py-24 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-4">Simple pricing</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Pay per lead, not per seat
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Start free. No credit card required. Upgrade when you need more leads.
          </p>
        </div>
      </section>

      {/* Plan cards */}
      <section className="pb-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PricingCards variant="full" />
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-16 sm:py-20 bg-muted/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-center mb-10">
            Full feature comparison
          </h2>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-card">
                  <th className="text-left px-5 py-4 font-semibold text-foreground w-48">Feature</th>
                  {Object.values(PLANS).map((p) => (
                    <th key={p.name} className="text-center px-4 py-4 font-semibold text-foreground min-w-[100px]">
                      {p.name}
                      {p.price > 0 && (
                        <div className="text-xs font-normal text-muted-foreground mt-0.5">${p.price}/mo</div>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row, i) => (
                  <tr key={row.label} className={i % 2 === 0 ? 'bg-background' : 'bg-card'}>
                    <td className="px-5 py-3 text-muted-foreground font-medium">{row.label}</td>
                    <td className="text-center px-4 py-3"><Cell value={row.free} /></td>
                    <td className="text-center px-4 py-3"><Cell value={row.starter} /></td>
                    <td className="text-center px-4 py-3"><Cell value={row.growth} /></td>
                    <td className="text-center px-4 py-3"><Cell value={row.pro} /></td>
                    <td className="text-center px-4 py-3"><Cell value={row.business} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Credit packs */}
      <section className="py-16 sm:py-20 bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
              Need extra credits? Buy a pack
            </h2>
            <p className="text-muted-foreground">
              One-time purchases. Credits never expire. Stack on top of any plan.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {CREDIT_PACKS.map((pack) => (
              <div
                key={pack.id}
                className="rounded-xl border border-border bg-card p-5 text-center hover:border-primary transition-colors"
              >
                <p className="font-bold text-lg text-foreground">{pack.name}</p>
                <p className="text-2xl font-bold text-primary mt-1">{pack.credits.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mb-3">credits</p>
                <p className="text-xl font-semibold text-foreground">${pack.price}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  ${(pack.price / pack.credits).toFixed(3)}/credit
                </p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-sm text-muted-foreground text-center">
            Credit packs are added to your account after checkout and never expire.{' '}
            <Link href="/register" className="text-primary hover:underline">
              Sign up first →
            </Link>
          </p>
        </div>
      </section>

      {/* FAQ snippet */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Still have questions?</h2>
          <p className="text-muted-foreground mb-6">
            Check the FAQ on the landing page or email us — we reply within 24 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register" className={buttonVariants()}>
              Start free — 30 credits
            </Link>
            <Link href="/#faq" className={cn(buttonVariants({ variant: 'outline' }))}>
              Read FAQ
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
