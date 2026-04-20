import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy | LeadHive',
  description: 'How LeadHive collects, uses, and protects your personal data.',
  alternates: { canonical: '/privacy' },
}

const LAST_UPDATED = '2025-01-01'

export default function PrivacyPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Legal</p>
          <h1 className="text-4xl font-bold text-foreground mb-3">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">
            Last updated:{' '}
            {new Date(LAST_UPDATED).toLocaleDateString('en-GB', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <div className="prose prose-slate max-w-none space-y-8 text-foreground">
          {[
            {
              title: '1. Who we are',
              content:
                'LeadHive ("we", "us", "our") operates the leadhive.com platform, a B2B lead generation service. This Privacy Policy explains how we collect, use, and protect information when you use our service. For questions, contact us at privacy@leadhive.com.',
            },
            {
              title: '2. Information we collect',
              content:
                'We collect: (a) Account data — name, email address, and authentication provider (Google or magic link). (b) Usage data — search queries, credits used, and lead lists you save. (c) Payment data — handled by Polar.sh and PayPal; we do not store card details. (d) Log data — IP addresses, browser type, and access timestamps for security and debugging.',
            },
            {
              title: '3. How we use your data',
              content:
                'We use your data to: provide and improve the LeadHive service; process payments and manage your credits; send transactional emails (welcome, low credits, payment receipts); prevent fraud and enforce our Terms of Service; comply with legal obligations.',
            },
            {
              title: '4. Data sharing',
              content:
                'We do not sell your personal data. We share data only with: (a) Service providers — Neon (database), Upstash (cache), Hunter.io, SerpAPI (search), ZeroBounce, Proxycurl, Resend (email), Polar.sh, PayPal — each bound by GDPR-compliant agreements. (b) Legal authorities — only when required by law.',
            },
            {
              title: '5. Lead data & third-party sources',
              content:
                'LeadHive searches public sources (Google, LinkedIn public profiles, company websites) and licensed APIs (Hunter.io, Proxycurl). We do not create profiles of private individuals. All lead data sourced is business-contact information used for legitimate B2B outreach under GDPR Article 6(1)(f).',
            },
            {
              title: '6. Your rights (GDPR)',
              content:
                'If you are in the EEA/UK, you have the right to: access, correct, or delete your personal data; restrict or object to processing; data portability; lodge a complaint with your supervisory authority. To exercise these rights, email privacy@leadhive.com. We respond within 30 days.',
            },
            {
              title: '7. Data retention',
              content:
                'We retain your account data for as long as your account is active, plus 90 days after deletion for fraud prevention. API usage logs are retained for 12 months. Search cache data is retained for up to 30 days.',
            },
            {
              title: '8. Cookies',
              content:
                'We use strictly necessary cookies for authentication sessions. We do not use advertising or tracking cookies. You can disable cookies in your browser, but this will break authentication.',
            },
            {
              title: '9. Security',
              content:
                'We use industry-standard TLS encryption in transit and AES-256 at rest for sensitive data. We run a daily API budget circuit breaker to prevent runaway costs. Webhook payloads are signature-verified. API keys are stored as environment variables, never in code.',
            },
            {
              title: '10. Changes to this policy',
              content:
                'We may update this policy. Significant changes will be notified by email. Continued use of LeadHive after the effective date constitutes acceptance of the updated policy.',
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
