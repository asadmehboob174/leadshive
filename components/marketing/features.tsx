'use client'

import { motion } from 'framer-motion'
import { Search, Mail, Shield, Zap, BarChart3, Database, Settings, FileText } from 'lucide-react'

const FEATURES = [
  {
    icon: Search,
    title: 'Multi-Source Search',
    description:
      'Search Google, trade directories, LinkedIn, and company websites simultaneously for the most complete picture of any company.',
    color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    icon: Mail,
    title: 'Verified Emails',
    description:
      'Every email is found by Hunter.io and optionally verified by ZeroBounce. No more bounced campaigns or wasted outreach.',
    color: 'bg-green-500/10 text-green-600 dark:text-green-400',
  },
  {
    icon: Zap,
    title: 'Credit Cost Estimator',
    description:
      'See exactly how many credits a search costs before you click Search. Full transparency, always — no bill shock.',
    color: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  },
  {
    icon: Shield,
    title: 'Daily Budget Protection',
    description:
      'A built-in circuit breaker halts spending when your daily API budget is hit. Your money is always protected.',
    color: 'bg-red-500/10 text-red-600 dark:text-red-400',
  },
  {
    icon: Database,
    title: 'Smart Caching',
    description:
      'Repeat searches for the same company cost zero credits. Results are cached for 7 days so your credits go further.',
    color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
  {
    icon: BarChart3,
    title: 'Lead Management',
    description:
      'Save leads to named lists, track status (new / contacted / converted), and export CSV with one click.',
    color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Settings,
    title: 'Set your filters',
    description: 'Pick industry, country, job titles, and company size. See the credit cost before you search.',
  },
  {
    step: '02',
    icon: Search,
    title: 'Get verified leads',
    description: 'LeadHive searches Google and Hunter.io simultaneously and returns verified contacts in seconds.',
  },
  {
    step: '03',
    icon: FileText,
    title: 'Export & reach out',
    description: 'Save to a named list, export CSV, and start your outreach. Upgrade for LinkedIn enrichment.',
  },
]

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.09 } },
}
const card = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
}

export function Features() {
  return (
    <>
      {/* How it works */}
      <section className="relative py-20 sm:py-28 bg-muted/30 overflow-hidden" id="features">
        {/* Subtle grid inside section */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: [
              'linear-gradient(rgba(0,0,0,0.025) 1px, transparent 1px)',
              'linear-gradient(to right, rgba(0,0,0,0.025) 1px, transparent 1px)',
            ].join(', '),
            backgroundSize: '60px 60px',
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, transparent 40%, oklch(0.97 0 0) 100%)' }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">How it works</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              From zero to a full pipeline in 3 steps
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              No training required. No complicated setup. Just results.
            </p>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-8">
            {/* Connector line — visible on sm+ */}
            <div
              aria-hidden
              className="hidden sm:block absolute top-8 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-px border-t-2 border-dashed border-border"
            />

            {HOW_IT_WORKS.map((s) => {
              const Icon = s.icon
              return (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: 'easeOut' as const }}
                  className="flex flex-col items-center text-center relative"
                >
                  <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 mb-5 z-10">
                    <Icon className="w-7 h-7" />
                    <span className="absolute -top-2 -right-2 flex items-center justify-center w-6 h-6 rounded-full bg-card border-2 border-border text-[10px] font-bold text-foreground">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 text-lg">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">{s.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="py-20 sm:py-28 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Features</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Everything you need to fill your pipeline
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Built for manufacturers and B2B exporters who need quality leads without the ZoomInfo price tag.
            </p>
          </div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <motion.div
                  key={f.title}
                  variants={card}
                  className="group rounded-2xl border border-border bg-card p-6 hover:shadow-lg hover:border-primary/30 transition-all duration-200"
                >
                  <div className={`flex items-center justify-center w-11 h-11 rounded-xl ${f.color} mb-4 group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>
    </>
  )
}
