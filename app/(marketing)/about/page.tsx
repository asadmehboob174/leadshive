import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Target, Shield, Zap } from 'lucide-react'

export const metadata: Metadata = {
  title: 'About LeadHive | B2B Lead Generation Built for Exporters',
  description:
    'LeadHive was built to give manufacturers and B2B exporters access to the same quality leads as Fortune 500 companies — without the ZoomInfo price tag.',
  alternates: { canonical: '/about' },
}

const VALUES = [
  {
    icon: Target,
    title: 'Built for exporters',
    description:
      'We started LeadHive because we saw manufacturers in MENA, South Asia, and Eastern Europe paying $400+/month for tools designed for US SaaS teams. We fix that.',
  },
  {
    icon: Zap,
    title: 'Transparency first',
    description:
      'You always see the credit cost before a search. No usage-based surprise bills. No hidden per-seat fees. Just pay for what you use.',
  },
  {
    icon: Shield,
    title: 'Your budget is sacred',
    description:
      'A built-in circuit breaker stops API spend the moment your daily budget is reached. We protect your money like it\'s our own.',
  },
]

export default function AboutPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">About Us</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
            B2B leads should be affordable for everyone
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            LeadHive was built by exporters, for exporters. We believe that a textile manufacturer in
            Lahore or a food exporter in Istanbul deserves the same lead quality as a Silicon Valley startup —
            at a price that makes sense.
          </p>
        </div>

        {/* Story */}
        <div className="prose prose-slate max-w-none mb-16">
          <div className="rounded-2xl border border-border bg-card p-8 space-y-4 text-foreground">
            <h2 className="text-2xl font-bold">Our story</h2>
            <p className="text-muted-foreground leading-relaxed">
              We watched B2B exporters — the kind of companies that make real things and ship them around the
              world — get priced out of tools like ZoomInfo ($15,000/year) and Apollo ($480/month). These platforms
              were designed for US enterprise SaaS companies, not for a 50-person factory in Turkey trying to find
              hotel procurement managers in Germany.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              So we built LeadHive. A credit-based platform that lets you pay per lead, not per seat. You search
              Google, Hunter.io, and LinkedIn simultaneously through a single interface. You see the cost before
              you click. And you never pay for data you already have cached.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Today, LeadHive is used by exporters in 30+ countries — from cleaning companies in the UK to
              agricultural exporters in Brazil and electronics manufacturers in South Korea.
            </p>
          </div>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
          {VALUES.map((v) => {
            const Icon = v.icon
            return (
              <div key={v.title} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
              </div>
            )
          })}
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-3">Ready to try it?</h2>
          <p className="text-muted-foreground mb-6">
            30 free credits. No credit card. Find your first verified lead in under 2 minutes.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Start Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
