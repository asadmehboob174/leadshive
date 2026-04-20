import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service | LeadHive',
  description: 'LeadHive Terms of Service — the rules governing your use of the platform.',
  alternates: { canonical: '/terms' },
}

const LAST_UPDATED = '2025-01-01'

export default function TermsPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Legal</p>
          <h1 className="text-4xl font-bold text-foreground mb-3">Terms of Service</h1>
          <p className="text-sm text-muted-foreground">
            Last updated:{' '}
            {new Date(LAST_UPDATED).toLocaleDateString('en-GB', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <div className="space-y-8 text-foreground">
          {[
            {
              title: '1. Acceptance',
              content:
                'By creating an account or using LeadHive ("Service"), you agree to these Terms. If you do not agree, do not use the Service. These Terms form a binding contract between you and LeadHive.',
            },
            {
              title: '2. Eligibility',
              content:
                'You must be at least 18 years old and have authority to bind your organisation to these Terms. The Service is for business use only — not for generating personal/consumer leads.',
            },
            {
              title: '3. Credits & payments',
              content:
                'Credits are consumed when you perform searches and enrichments. Credit costs are shown before each search. Free plan credits (30) are one-time and do not reset. Paid plan credits reset on the 1st of each calendar month. Unused monthly credits do not roll over. Credit packs (one-time purchases) never expire. All prices are in USD.',
            },
            {
              title: '4. Refund policy',
              content:
                'Subscription fees may be refunded within 7 days of purchase if no credits have been consumed in that billing cycle. Credit packs are non-refundable once any credits from the pack have been used. Refund requests must be emailed to support@leadhive.com.',
            },
            {
              title: '5. Permitted use',
              content:
                'You may use LeadHive only for lawful B2B prospecting and outreach. You must comply with all applicable laws including GDPR, CAN-SPAM, and CASL. You may not: scrape or bulk-download data beyond your plan limits; resell lead data (except on the Business white-label plan); use automated scripts to bypass rate limits; attempt to access other users\' data.',
            },
            {
              title: '6. Prohibited use',
              content:
                'You may not use LeadHive to: generate leads for consumer products, gambling, cryptocurrency schemes, or adult content; send unsolicited spam (cold email is lawful B2B outreach — mass spam is not); violate any applicable law; impersonate another person or company.',
            },
            {
              title: '7. Data accuracy',
              content:
                'LeadHive aggregates data from third-party sources (Google, Hunter.io, Proxycurl, ZeroBounce). We do not guarantee the accuracy, completeness, or currency of any lead data. Credits are consumed for successful API calls regardless of whether the returned data meets your expectations.',
            },
            {
              title: '8. Account suspension',
              content:
                'We may suspend or terminate your account immediately for: violation of these Terms; fraudulent use of the payment system; attempting to exploit or circumvent the credit system; abuse of the API or rate limits.',
            },
            {
              title: '9. Limitation of liability',
              content:
                'LeadHive is provided "as is". To the maximum extent permitted by law, we are not liable for any indirect, incidental, or consequential damages including lost profits, lost data, or business interruption. Our total liability for any claim is capped at the amount you paid us in the 3 months preceding the claim.',
            },
            {
              title: '10. Intellectual property',
              content:
                'LeadHive and its logos, trademarks, and software are owned by LeadHive. You retain ownership of lead lists you create. By using the Service, you grant us a limited licence to store and process your data to provide the Service.',
            },
            {
              title: '11. Governing law',
              content:
                'These Terms are governed by the laws of England and Wales. Disputes shall be resolved in the courts of England and Wales, unless you are a consumer in a jurisdiction with mandatory local consumer law protections.',
            },
            {
              title: '12. Changes to terms',
              content:
                'We may update these Terms at any time. Significant changes will be notified by email 14 days in advance. Continued use after the effective date constitutes acceptance.',
            },
          ].map((section) => (
            <div key={section.title} className="border-b border-border pb-6 last:border-0">
              <h2 className="text-lg font-semibold text-foreground mb-2">{section.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{section.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
