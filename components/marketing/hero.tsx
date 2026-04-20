'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion'
import { ArrowRight, CheckCircle, Building2, Mail, ExternalLink, TrendingUp, Users, Globe, Zap } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/* ─── Blinking 4-pointed star ────────────────────────────────── */
function Star({ size = 20, x, y, delay = 0 }: { size?: number; x: string; y: string; delay?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="absolute pointer-events-none text-primary"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: [0, 1, 0.3, 1, 0], scale: [0.5, 1, 0.8, 1, 0.5] }}
      transition={{ duration: 3 + delay, repeat: Infinity, delay, ease: 'easeInOut' }}
    >
      <path d="M12 0 C12.5 7 17 11 24 12 C17 13 12.5 17 12 24 C11.5 17 7 13 0 12 C7 11 11.5 7 12 0Z" />
    </motion.svg>
  )
}

const STARS = [
  { size: 48, x: '8%',  y: '18%', delay: 0 },
  { size: 14, x: '15%', y: '55%', delay: 0.8 },
  { size: 36, x: '22%', y: '32%', delay: 1.6 },
  { size: 10, x: '5%',  y: '72%', delay: 2.2 },
  { size: 52, x: '88%', y: '22%', delay: 0.4 },
  { size: 14, x: '80%', y: '58%', delay: 1.2 },
  { size: 40, x: '92%', y: '68%', delay: 2.0 },
  { size: 10, x: '75%', y: '38%', delay: 0.9 },
  { size: 32, x: '48%', y: '92%', delay: 1.4 },
  { size: 8,  x: '55%', y: '88%', delay: 2.5 },
]

/* ─── Rotating headline phrases ──────────────────────────────── */
const PHRASES = [
  { text: 'Faster & Cheaper', from: 'oklch(0.493 0.252 292.6)', to: 'oklch(0.748 0.185 83.5)' },
  { text: 'Smarter & Faster', from: 'oklch(0.55 0.22 250)', to: 'oklch(0.493 0.252 292.6)' },
  { text: 'At Any Scale',     from: 'oklch(0.65 0.2 30)',  to: 'oklch(0.748 0.185 83.5)' },
  { text: 'In Minutes',       from: 'oklch(0.55 0.2 165)', to: 'oklch(0.493 0.252 292.6)' },
]

function RotatingPhrase() {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    const id = setInterval(() => setIndex(i => (i + 1) % PHRASES.length), 3000)
    return () => clearInterval(id)
  }, [])

  const { text, from, to } = PHRASES[index]
  const gradient = `linear-gradient(135deg, ${from}, ${to})`

  if (reduced) {
    return <span className="bg-clip-text text-transparent" style={{ backgroundImage: gradient }}>{text}</span>
  }

  return (
    <span className="relative inline-block overflow-hidden" style={{ minHeight: '1.1em' }}>
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          className="bg-clip-text text-transparent inline-block"
          style={{ backgroundImage: gradient }}
          initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0,  filter: 'blur(0px)' }}
          exit={{   opacity: 0, y: -30, filter: 'blur(8px)' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* ─── Data ────────────────────────────────────────────────────── */
const STATS = [
  { icon: TrendingUp, value: '500K+', label: 'Leads found' },
  { icon: CheckCircle, value: '94%',  label: 'Email accuracy' },
  { icon: Globe,       value: '30+',  label: 'Countries' },
  { icon: Zap,         value: '85%',  label: 'Cheaper than ZoomInfo' },
]

const MOCK_LEADS = [
  { company: 'Müller Packaging GmbH',   name: 'Stefan Müller',  role: 'Procurement Director', country: 'DE', avatar: 'SM', color: 'from-violet-500 to-purple-600' },
  { company: 'Apex Cleaning Services',  name: 'Sarah Johnson',  role: 'Operations Director',  country: 'UK', avatar: 'SJ', color: 'from-blue-500 to-cyan-600' },
  { company: 'AgroMex Internacional',   name: 'Carlos Rivera',  role: 'Purchasing Manager',    country: 'MX', avatar: 'CR', color: 'from-emerald-500 to-teal-600' },
]

const TRUST = [
  '30 free credits — no card needed',
  'Verified emails via Hunter.io',
  'Cancel anytime',
]

const container = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}
const item = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

/* ─── Hero ────────────────────────────────────────────────────── */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background">

      {/* ── Background layers ── */}
      {/* Dot grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: 'radial-gradient(circle, oklch(0.493 0.252 292.6 / 0.12) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      {/* Vignette fade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 30%, hsl(var(--background)) 80%)',
        }}
      />
      {/* Top-center glow blob */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -z-10 top-[-120px] left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-[120px]"
        style={{ background: 'oklch(0.493 0.252 292.6 / 0.12)' }}
        animate={{ scale: [1, 1.06, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Bottom accent blob */}
      <div
        aria-hidden
        className="pointer-events-none absolute -z-10 bottom-0 right-1/4 w-[600px] h-[400px] rounded-full blur-[100px]"
        style={{ background: 'oklch(0.748 0.185 83.5 / 0.06)' }}
      />

      {/* ── Blinking stars ── */}
      {STARS.map((s, i) => <Star key={i} {...s} />)}

      {/* ── Main content ── */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 sm:pt-32 sm:pb-20">

        {/* Top section — centered text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center text-center"
        >
          {/* Badge */}
          <motion.div variants={item}>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary mb-8 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Open beta — 30 free credits, no card required
            </div>
          </motion.div>

          {/* H1 */}
          <motion.h1
            variants={item}
            className="text-5xl sm:text-6xl lg:text-[80px] font-bold tracking-tight text-foreground leading-[1.05] mb-6"
          >
            Find B2B Leads
            <br />
            <RotatingPhrase />
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={item}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed mb-10"
          >
            Reach verified procurement managers, purchasing directors, and decision-makers
            at factories, hotels &amp; cleaning companies — at a fraction of ZoomInfo&apos;s cost.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={item} className="flex flex-col sm:flex-row items-center gap-3 mb-8">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'gap-2 text-base px-8 h-12 rounded-xl shadow-xl',
                'shadow-[0_8px_32px_oklch(0.493_0.252_292.6/0.4)]',
              )}
            >
              Start Free — 30 Credits <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'gap-2 text-base px-8 h-12 rounded-xl border-border/60 hover:border-primary/40',
              )}
            >
              Sign In
            </Link>
          </motion.div>

          {/* Trust checks */}
          <motion.ul variants={item} className="flex flex-wrap justify-center gap-5 text-sm text-muted-foreground mb-14">
            {TRUST.map(t => (
              <li key={t} className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                {t}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-14 max-w-3xl mx-auto"
        >
          {STATS.map(({ icon: Icon, value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-border/60 bg-card/60 backdrop-blur px-4 py-5 shadow-sm"
            >
              <Icon className="w-5 h-5 text-primary mb-0.5" />
              <span className="text-2xl font-bold text-foreground">{value}</span>
              <span className="text-xs text-muted-foreground text-center leading-tight">{label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Demo card */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl"
        >
          {/* Outer glow wrapper */}
          <div
            className="rounded-2xl p-px"
            style={{ background: 'linear-gradient(135deg, oklch(0.493 0.252 292.6 / 0.35), oklch(0.748 0.185 83.5 / 0.2), transparent)' }}
          >
            <div className="rounded-2xl overflow-hidden bg-card shadow-2xl">

              {/* Browser bar */}
              <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border/50 bg-muted/40">
                <div className="flex gap-1.5 shrink-0">
                  <div className="w-3 h-3 rounded-full bg-red-400/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
                  <div className="w-3 h-3 rounded-full bg-green-400/80" />
                </div>
                {/* URL bar */}
                <div className="flex-1 flex items-center gap-2 rounded-md bg-background/60 border border-border/40 px-3 py-1">
                  <div className="w-3 h-3 rounded-full border border-border/60 shrink-0" />
                  <span className="text-xs text-muted-foreground/60 font-mono">app.leadhive.com/search</span>
                </div>
                <motion.div
                  className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-primary px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20"
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
                  </span>
                  Live
                </motion.div>
              </div>

              {/* Active filters bar */}
              <div className="flex items-center gap-2 px-5 py-3 border-b border-border/30 bg-muted/20 flex-wrap">
                <span className="text-xs text-muted-foreground shrink-0">Filters:</span>
                {['Manufacturing', 'Germany · UK', 'Procurement Manager', '50–500 employees'].map(chip => (
                  <span key={chip} className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium border border-primary/15">
                    {chip}
                  </span>
                ))}
                <div className="ml-auto text-xs text-muted-foreground/50 font-mono">3 results</div>
              </div>

              {/* Lead rows */}
              <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.18, delayChildren: 1.1 } }, hidden: {} }}
                className="divide-y divide-border/40"
              >
                {MOCK_LEADS.map(lead => (
                  <motion.div
                    key={lead.company}
                    variants={{ hidden: { opacity: 0, x: -16 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } } }}
                    className="flex items-center justify-between px-5 py-4 hover:bg-muted/20 transition-colors group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Avatar */}
                      <div className={cn('flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br text-white text-[11px] font-bold shrink-0 shadow-sm', lead.color)}>
                        {lead.avatar}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{lead.company}</p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {lead.name} &middot; <span className="text-muted-foreground/70">{lead.role}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-4">
                      <span className="hidden sm:inline text-xs font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/40">
                        {lead.country}
                      </span>
                      <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-primary/8 border border-primary/15">
                        <Mail className="w-3 h-3 text-primary" />
                        <span className="text-[11px] text-primary font-medium hidden sm:inline">verified</span>
                      </div>
                      <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-blue-500/8 border border-blue-500/15">
                        <ExternalLink className="w-3 h-3 text-blue-500" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              {/* Footer */}
              <div className="flex items-center justify-between px-5 py-3 border-t border-border/40 bg-muted/30">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    3 leads
                  </span>
                  <span>·</span>
                  <span>9 credits used</span>
                </div>
                <span className="text-xs font-medium text-primary flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  Repeat searches are free
                </span>
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  )
}
