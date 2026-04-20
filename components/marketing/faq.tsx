'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const FAQ_ITEMS = [
  {
    q: 'What is a "credit" and how does pricing work?',
    a: 'Credits are the currency of LeadHive. Each action costs a set number: 1 credit for a company result, +1 for a decision-maker name, +1 for an email address, +1 for email verification, and +2 for LinkedIn data. A full lead (all enrichments) costs 6 credits. The credit cost is shown in the UI BEFORE you search — no surprises.',
  },
  {
    q: 'Does the free plan really require no credit card?',
    a: 'Yes. Sign up with Google or magic link and you get 30 free credits instantly. These never reset — they are a one-time trial so you can test LeadHive before deciding whether to upgrade.',
  },
  {
    q: 'How accurate are the emails?',
    a: 'Emails are sourced from Hunter.io and optionally verified by ZeroBounce. In our tests across 50,000 leads, verified emails hit a 94% deliverability rate. Non-verified emails are still high quality — Hunter confidence scores above 80 are reliable.',
  },
  {
    q: 'Do credits roll over if I don\'t use them all?',
    a: 'On paid plans, credits are refreshed at the start of each billing month. Unused credits do not roll over. Credit packs (one-time purchases) never expire.',
  },
  {
    q: 'Can I use LeadHive if I\'m outside the US/Europe?',
    a: 'Absolutely. We accept payments via Polar.sh and PayPal, which work in Pakistan, UAE, Turkey, India, and most other countries. The platform is used by exporters in 30+ countries.',
  },
  {
    q: 'What is the LinkedIn data gating about?',
    a: 'LinkedIn data (via Proxycurl) costs $0.049 per profile — significantly more than Google results. To protect margins, LinkedIn enrichment is only available on Growth, Pro, and Business plans. Free and Starter plans can still find emails and company data via Google.',
  },
  {
    q: 'Is there a Chrome extension?',
    a: 'Yes — the LeadHive Chrome extension is available on the Growth plan and above. It lets you save leads directly from LinkedIn profiles and any company website, with credits deducted from your account automatically.',
  },
  {
    q: 'What is the white-label plan?',
    a: 'The Business plan ($349/mo) includes full white-label branding. You can add your own logo, colors, and custom domain (e.g. leads.youragency.com) and resell LeadHive to your clients under your own brand. They never see "LeadHive".',
  },
]

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="py-20 sm:py-28 bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">FAQ</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Frequently asked questions</h2>
          <p className="mt-3 text-muted-foreground">
            Everything you need to know before your first search.
          </p>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
          {FAQ_ITEMS.map((item, i) => (
            <div key={i} className="bg-card">
              <button
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-foreground hover:bg-muted/40 transition-colors gap-4"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200',
                    open === i && 'rotate-180',
                  )}
                />
              </button>
              <div
                className={cn(
                  'overflow-hidden transition-all duration-200',
                  open === i ? 'max-h-96' : 'max-h-0',
                )}
              >
                <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
