import type { Metadata } from 'next'
import { Mail, MessageSquare, Clock } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Contact LeadHive | Support & Sales',
  description:
    'Get in touch with the LeadHive team for support, sales enquiries, or partnership opportunities.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Contact</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            We&apos;re here to help
          </h1>
          <p className="text-lg text-muted-foreground">
            Questions about credits, billing, or enterprise plans? Reach out — we respond fast.
          </p>
        </div>

        {/* Contact methods */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {[
            {
              icon: Mail,
              title: 'Email support',
              value: 'support@leadhive.com',
              href: 'mailto:support@leadhive.com',
              note: 'For account & billing help',
            },
            {
              icon: MessageSquare,
              title: 'Sales enquiries',
              value: 'sales@leadhive.com',
              href: 'mailto:sales@leadhive.com',
              note: 'Enterprise & white-label',
            },
            {
              icon: Clock,
              title: 'Response time',
              value: '< 24 hours',
              href: null,
              note: 'Mon – Fri, 9am – 6pm UTC',
            },
          ].map((c) => {
            const Icon = c.icon
            return (
              <div key={c.title} className="rounded-2xl border border-border bg-card p-6 text-center">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 mx-auto mb-3">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">{c.title}</p>
                {c.href ? (
                  <a href={c.href} className="text-sm font-semibold text-primary hover:underline">
                    {c.value}
                  </a>
                ) : (
                  <p className="text-sm font-semibold text-foreground">{c.value}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{c.note}</p>
              </div>
            )
          })}
        </div>

        {/* Quick FAQ */}
        <div className="rounded-2xl border border-border bg-card p-8">
          <h2 className="text-xl font-bold text-foreground mb-6">Quick answers</h2>
          <div className="space-y-5">
            {[
              {
                q: 'I lost my free credits — can you restore them?',
                a: 'Free plan credits (30) are one-time only and do not reset. Upgrading to Starter or above gives you monthly credits.',
              },
              {
                q: 'Can I get a refund on unused credits?',
                a: 'Subscription refunds are handled case-by-case within 7 days of purchase. Credit packs are non-refundable once used.',
              },
              {
                q: 'Do you offer a discount for NGOs or startups?',
                a: 'Yes — email sales@leadhive.com with your organisation details and we will review your request.',
              },
              {
                q: 'Can I request a custom enterprise plan?',
                a: 'Absolutely. Email sales@leadhive.com with your volume requirements and we will put together a custom quote.',
              },
            ].map((item) => (
              <div key={item.q} className="border-b border-border pb-5 last:border-0 last:pb-0">
                <p className="text-sm font-semibold text-foreground mb-1">{item.q}</p>
                <p className="text-sm text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
