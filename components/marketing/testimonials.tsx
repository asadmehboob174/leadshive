'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Star } from 'lucide-react'

const TESTIMONIALS = [
  {
    name: 'Ahmed Al-Rashid',
    role: 'Export Director',
    company: 'Cappah International',
    country: 'UAE',
    avatar: 'AA',
    avatarColor: 'bg-blue-500',
    rating: 5,
    text: 'LeadHive replaced a $400/month Apollo subscription. We now find procurement managers at European factories in minutes — verified emails, no bounces.',
  },
  {
    name: 'Priya Sharma',
    role: 'Business Development Manager',
    company: 'Textile Links Ltd',
    country: 'India',
    avatar: 'PS',
    avatarColor: 'bg-pink-500',
    rating: 5,
    text: 'The credit estimator shows you the cost before you search. That alone saved us from wasting budget on junk results. Very transparent platform.',
  },
  {
    name: 'Klaus Weber',
    role: 'Sales Director',
    company: 'Europack GmbH',
    country: 'Germany',
    avatar: 'KW',
    avatarColor: 'bg-green-600',
    rating: 5,
    text: 'We tested ZoomInfo, Apollo, and LeadHive side by side. LeadHive found the same decision-makers at 15% of the cost. The caching means repeat searches are free.',
  },
  {
    name: 'Maria Santos',
    role: 'Founder',
    company: 'CleanPro Agency',
    country: 'UK',
    avatar: 'MS',
    avatarColor: 'bg-orange-500',
    rating: 5,
    text: 'I needed hospitality leads in the UK and UAE. Found 200 verified contacts in a single afternoon. White-label on the Business plan lets me resell to my clients.',
  },
]

const STATS = [
  { label: 'Leads found', value: '500K+', raw: 500 },
  { label: 'Countries covered', value: '30+', raw: 30 },
  { label: 'Avg email accuracy', value: '94%', raw: 94 },
  { label: 'vs ZoomInfo price', value: '−85%', raw: 85 },
]

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
}
const card = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
}

function StatCounter({ stat }: { stat: typeof STATS[0] }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      key={stat.label}
      initial={{ opacity: 0, y: 12 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease: 'easeOut' as const }}
      className="min-w-[110px] text-center"
    >
      <motion.p
        className="text-3xl font-bold text-primary"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={isInView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' as const }}
      >
        {stat.value}
      </motion.p>
      <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
    </motion.div>
  )
}

export function Testimonials() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })

  return (
    <section className="relative py-20 sm:py-28 bg-muted/30 overflow-hidden">
      {/* Grid */}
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

      <div ref={sectionRef} className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Testimonials</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Trusted by B2B exporters worldwide</h2>
          <p className="mt-3 text-muted-foreground">
            Join hundreds of manufacturers and agencies who switched from ZoomInfo and Apollo.
          </p>
        </motion.div>

        {/* Cards */}
        <motion.div
          variants={container}
          initial="hidden"
          animate={isInView ? 'show' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 gap-6"
        >
          {TESTIMONIALS.map((t) => (
            <motion.div
              key={t.name}
              variants={card}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="rounded-2xl border border-border bg-card p-6 flex flex-col gap-4 hover:shadow-lg hover:border-primary/20 transition-shadow duration-300"
            >
              {/* Stars */}
              <div className="flex items-center gap-1">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                ))}
              </div>
              <p className="text-foreground leading-relaxed">&ldquo;{t.text}&rdquo;</p>
              {/* Author */}
              <div className="flex items-center gap-3 mt-auto pt-2 border-t border-border">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full ${t.avatarColor} text-white text-sm font-bold shrink-0`}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.role} · {t.company} · {t.country}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Animated stat counters */}
        <div className="mt-14 flex flex-wrap justify-center gap-10">
          {STATS.map((stat) => (
            <StatCounter key={stat.label} stat={stat} />
          ))}
        </div>
      </div>
    </section>
  )
}
