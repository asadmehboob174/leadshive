import Link from 'next/link'
import { Zap, CheckCircle, Building2, Mail } from 'lucide-react'

const BRAND_FEATURES = [
  '30 free credits — no credit card',
  'Verified emails from Hunter.io',
  'Leads cached 24h — repeat searches free',
]

const MOCK_LEADS = [
  { company: 'Müller Packaging GmbH', role: 'Procurement Director', country: 'DE', verified: true },
  { company: 'Apex Cleaning Services', role: 'Operations Director', country: 'UK', verified: true },
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left brand panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[55%] relative flex-col bg-primary overflow-hidden">
        {/* Background pattern */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Gradient blobs */}
        <div
          aria-hidden
          className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-white/5 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full bg-accent/20 blur-3xl"
        />

        <div className="relative flex flex-col h-full px-10 xl:px-16 py-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 mb-auto">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/15 backdrop-blur border border-white/20">
              <Zap className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">LeadHive</span>
          </Link>

          {/* Main copy */}
          <div className="my-auto py-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3 py-1.5 text-xs font-medium text-white/80 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              B2B Lead Generation Platform
            </div>

            <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
              Find verified decision-makers in any B2B industry
            </h2>
            <p className="text-white/70 text-base leading-relaxed mb-8">
              Search procurement managers, purchasing directors, and operations heads at factories,
              hotels, and cleaning companies — at 15% of the cost of ZoomInfo.
            </p>

            <ul className="space-y-3 mb-10">
              {BRAND_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-white/80">
                  <CheckCircle className="w-4 h-4 text-accent shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            {/* Mini lead preview card */}
            <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur overflow-hidden">
              <div className="px-4 py-2.5 border-b border-white/10 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-white/20" />
                  <div className="w-2 h-2 rounded-full bg-white/20" />
                  <div className="w-2 h-2 rounded-full bg-white/20" />
                </div>
                <span className="text-xs text-white/50 ml-1">Search results</span>
              </div>
              <div className="divide-y divide-white/10">
                {MOCK_LEADS.map((lead) => (
                  <div key={lead.company} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/10">
                        <Building2 className="w-3.5 h-3.5 text-white/70" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{lead.company}</p>
                        <p className="text-xs text-white/60">{lead.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/10 text-white/60 font-mono">
                        {lead.country}
                      </span>
                      {lead.verified && (
                        <Mail className="w-3.5 h-3.5 text-accent" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-white/10 text-xs text-white/40">
                2 leads · 6 credits · cached ✓
              </div>
            </div>
          </div>

          {/* Bottom stats */}
          <div className="flex gap-8 mt-auto">
            {[
              { value: '500K+', label: 'Leads found' },
              { value: '94%', label: 'Email accuracy' },
              { value: '30+', label: 'Countries' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-lg font-bold text-white">{s.value}</p>
                <p className="text-xs text-white/55">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col min-h-screen bg-background">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2 px-6 py-5 border-b border-border">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">LeadHive</span>
          </Link>
        </div>

        {/* Form content — vertically centered */}
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            By continuing you agree to our{' '}
            <Link href="/terms" className="hover:text-foreground underline underline-offset-2 transition-colors">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="hover:text-foreground underline underline-offset-2 transition-colors">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
