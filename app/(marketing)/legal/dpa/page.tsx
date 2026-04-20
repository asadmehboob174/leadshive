import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Data Processing Agreement (DPA) | LeadHive',
  description: 'LeadHive Data Processing Agreement for GDPR compliance.',
  alternates: { canonical: '/legal/dpa' },
}

export default function DPAPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Legal</p>
          <h1 className="text-4xl font-bold text-foreground mb-3">Data Processing Agreement</h1>
          <p className="text-sm text-muted-foreground">For enterprise customers requiring GDPR Article 28 compliance</p>
        </div>

        <div className="rounded-2xl border border-border bg-muted/30 p-8 mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-3">Need a signed DPA?</h2>
          <p className="text-muted-foreground mb-4 leading-relaxed">
            Enterprise customers on the Pro or Business plan can request a signed Data Processing Agreement (DPA)
            for GDPR Article 28 compliance. The DPA covers:
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground mb-6">
            {[
              'Subject matter and duration of processing',
              'Nature and purpose of processing',
              'Type of personal data and categories of data subjects',
              'Obligations and rights of the controller',
              'Sub-processor list and management',
              'International data transfer safeguards (SCCs)',
              'Security measures and incident notification',
              'Data deletion and return obligations',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <a
            href="mailto:dpa@leadhive.com?subject=DPA Request"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Request a DPA — dpa@leadhive.com
          </a>
        </div>

        <div className="space-y-6 text-foreground">
          {[
            {
              title: 'Who processes your data',
              content:
                'LeadHive acts as a Data Processor when processing personal data on behalf of customers (Data Controllers). We process data only on documented instructions from the controller (your search queries and saved lists).',
            },
            {
              title: 'Sub-processors',
              content:
                'We use the following sub-processors: Neon (database hosting, US/EU), Upstash (Redis cache, EU), Hunter.io (email finding, EU), Proxycurl (LinkedIn data, US), ZeroBounce (email verification, US), Resend (email delivery, US). All sub-processors are bound by GDPR-compliant agreements.',
            },
            {
              title: 'International transfers',
              content:
                'Some sub-processors are located in the US. We rely on Standard Contractual Clauses (SCCs) approved by the European Commission for transfers to these processors.',
            },
            {
              title: 'Security measures',
              content:
                'We implement technical and organisational security measures including TLS 1.3 in transit, AES-256 at rest, role-based access control, audit logs, and regular security reviews.',
            },
          ].map((section) => (
            <div key={section.title} className="border-b border-border pb-6 last:border-0">
              <h2 className="text-lg font-semibold text-foreground mb-2">{section.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{section.content}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 text-sm text-muted-foreground">
          See also:{' '}
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>{' '}
          ·{' '}
          <Link href="/terms" className="text-primary hover:underline">
            Terms of Service
          </Link>
        </div>
      </div>
    </div>
  )
}
