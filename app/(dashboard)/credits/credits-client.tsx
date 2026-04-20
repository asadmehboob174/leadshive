'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Zap, Sparkles, CheckCircle2, ArrowRight,
  Building2, Users, ShieldCheck, Link2,
  Star, TrendingUp, BadgePercent, Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { PLANS, CREDIT_PACKS, type PlanName } from '@/config/plans'

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0 },
}

const planKeys: { key: PlanName; badge?: string }[] = [
  { key: 'starter' },
  { key: 'growth', badge: 'Most Popular' },
  { key: 'pro' },
  { key: 'business', badge: 'Best Value' },
]

const packGradients = [
  'from-slate-500 to-gray-600',
  'from-blue-500 to-cyan-500',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-500',
]

const packSavings = ['', 'Save 14%', 'Save 26%', 'Save 37%']

const planColors = [
  { bg: 'from-slate-50 to-gray-50', border: 'border-slate-200', accent: 'text-slate-700', badge: 'bg-slate-100 text-slate-600' },
  { bg: 'from-violet-50 to-purple-50', border: 'border-violet-200 ring-2 ring-violet-400/30', accent: 'text-violet-700', badge: 'bg-violet-500 text-white' },
  { bg: 'from-blue-50 to-cyan-50', border: 'border-blue-200', accent: 'text-blue-700', badge: 'bg-blue-100 text-blue-600' },
  { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', accent: 'text-amber-700', badge: 'bg-amber-100 text-amber-700' },
]

const costItems = [
  { label: 'Base Lead (Apollo / LinkedIn)',    cost: '1 credit',  icon: Search,   color: 'text-slate-500',   bg: 'bg-slate-100' },
  { label: 'Deep AI Enrichment',cost: '+1 credit',  icon: Sparkles,       color: 'text-violet-500',    bg: 'bg-violet-100' },
]

interface CreditsClientProps {
  currentPlan: string
  credits: number
}

export function CreditsClient({ currentPlan, credits }: CreditsClientProps) {
  const [loading, setLoading] = useState<string | null>(null)

  const plan = PLANS[currentPlan as PlanName]
  const maxC = plan?.credits ?? 30
  const pct  = Math.round(Math.min(100, (credits / maxC) * 100))
  const low  = pct < 20

  async function handleCheckout(type: 'plan' | 'pack', id: string) {
    setLoading(`${type}:${id}`)
    try {
      const res  = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id, provider: 'polar' }),
      })
      const data = await res.json() as { url?: string; error?: string }
      if (!res.ok || !data.url) throw new Error(data.error ?? 'Checkout failed')
      window.location.assign(data.url)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(null)
    }
  }

  return (
    <motion.div
      className="min-h-full bg-muted/20"
      variants={pageVariants}
      initial="initial"
      animate="animate"
    >
      {/* ── Header ─────────────────────────────── */}
      <div className="border-b bg-background/80 backdrop-blur px-6 h-16 flex items-center sticky top-0 z-10">
        <div className="max-w-5xl mx-auto w-full">
          <h1 className="text-[15px] font-bold text-foreground leading-tight">Credits &amp; Billing</h1>
          <p className="text-xs text-muted-foreground leading-tight">Manage your plan and purchase credits</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">

        {/* ── Balance hero card ──────────────────── */}
        <div className="relative overflow-hidden rounded-3xl border border-violet-200/60"
          style={{ background: 'linear-gradient(135deg,#f5f3ff 0%,#ede9fe 50%,#faf5ff 100%)' }}
        >
          {/* decorative circles */}
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle,#7c3aed,transparent)' }} />
          <div className="absolute -right-4 bottom-0 w-32 h-32 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle,#a855f7,transparent)' }} />

          <div className="relative px-8 py-7 flex flex-col sm:flex-row sm:items-center gap-6">
            {/* Icon */}
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-violet-200"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}
            >
              <Zap className="h-8 w-8 text-white" strokeWidth={2.5} />
            </div>

            {/* Balance */}
            <div className="flex-1">
              <p className="text-sm font-semibold text-violet-600/70 mb-1 uppercase tracking-wide">Current balance</p>
              <p className="text-4xl font-extrabold text-violet-900 mb-3 tabular-nums">
                {credits.toLocaleString()}
                <span className="text-xl font-semibold text-violet-500 ml-2">credits</span>
              </p>
              {/* Bar */}
              <div className="h-2 w-64 max-w-full rounded-full overflow-hidden bg-violet-200/50">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    background: low
                      ? 'linear-gradient(90deg,#f87171,#fb923c)'
                      : 'linear-gradient(90deg,#7c3aed,#a855f7)',
                  }}
                />
              </div>
              <p className="text-xs text-violet-500/80 mt-1.5">
                {pct}% remaining {plan?.monthlyReset ? '· resets monthly' : '· no monthly reset'}
              </p>
            </div>

            {/* Plan badge */}
            <div className="sm:text-right shrink-0">
              <p className="text-xs font-semibold text-violet-500/70 uppercase tracking-wide mb-1">Current plan</p>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold capitalize shadow-sm"
                style={{ background: 'white', color: '#7c3aed', border: '1.5px solid #ddd6fe' }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {plan?.name ?? currentPlan}
              </span>
              {low && (
                <p className="text-xs text-red-500 font-medium mt-2 flex items-center gap-1 justify-end">
                  <Zap className="h-3 w-3" /> Running low
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Tabs ───────────────────────────────── */}
        <Tabs defaultValue="packs">
          <TabsList className="h-10 p-1 bg-muted/60 rounded-xl w-fit">
            <TabsTrigger value="packs" className="rounded-lg px-5 text-sm font-medium data-[state=active]:shadow-sm">
              Credit Packs
            </TabsTrigger>
            <TabsTrigger value="plans" className="rounded-lg px-5 text-sm font-medium data-[state=active]:shadow-sm">
              Upgrade Plan
            </TabsTrigger>
          </TabsList>

          {/* ── Credit Packs ─────────────────────── */}
          <TabsContent value="packs" className="mt-6">
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07 } } }}
            >
              {CREDIT_PACKS.map((pack, i) => {
                const isLoading = loading === `pack:${pack.id}`
                const isBest    = i === 2
                const saving    = packSavings[i]
                const gradient  = packGradients[i]

                return (
                  <motion.div key={pack.id} variants={cardVariants}
                    className={`relative flex flex-col rounded-2xl border bg-card overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg ${isBest ? 'border-violet-300 shadow-md shadow-violet-100 ring-1 ring-violet-300/50' : 'border-border hover:border-muted-foreground/20'}`}
                  >
                    {/* Top gradient stripe */}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${gradient}`} />

                    {isBest && (
                      <div className="absolute top-4 right-4 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white' }}
                      >
                        <Star className="h-2.5 w-2.5" /> Best Value
                      </div>
                    )}

                    <div className="p-5 flex flex-col flex-1 gap-4">
                      <div>
                        <p className="font-bold text-foreground text-base mb-0.5">{pack.name}</p>
                        <p className="text-sm text-muted-foreground">{pack.credits.toLocaleString()} credits</p>
                      </div>

                      <div>
                        <div className="flex items-end gap-2 mb-1">
                          <span className="text-3xl font-extrabold text-foreground">${pack.price}</span>
                          {saving && (
                            <span className="flex items-center gap-0.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full mb-1">
                              <BadgePercent className="h-3 w-3" />{saving}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          ${(pack.price / pack.credits).toFixed(3)} per credit
                        </p>
                      </div>

                      <Button
                        className="w-full mt-auto font-semibold"
                        style={isBest ? { background: 'linear-gradient(135deg,#7c3aed,#9333ea)', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' } : {}}
                        variant={isBest ? 'default' : 'outline'}
                        onClick={() => handleCheckout('pack', pack.id)}
                        disabled={isLoading}
                      >
                        {isLoading ? 'Redirecting…' : 'Buy Now'}
                        {!isLoading && <ArrowRight className="h-4 w-4 ml-1" />}
                      </Button>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>

            <p className="text-xs text-muted-foreground mt-5 flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              One-time purchase · Credits never expire · No subscription required
            </p>
          </TabsContent>

          {/* ── Upgrade Plan ─────────────────────── */}
          <TabsContent value="plans" className="mt-6">
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07 } } }}
            >
              {planKeys.map(({ key, badge }, i) => {
                const p         = PLANS[key]
                const isCurrent = currentPlan === key
                const isLoading = loading === `plan:${key}`
                const col       = planColors[i]
                const isHighlight = i === 1

                return (
                  <motion.div key={key} variants={cardVariants}
                    className={`relative flex flex-col rounded-2xl border bg-gradient-to-br overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg ${col.bg} ${col.border}`}
                  >
                    {badge && (
                      <div className={`absolute top-4 right-4 text-[10px] font-bold px-2.5 py-1 rounded-full ${col.badge}`}>
                        {badge}
                      </div>
                    )}

                    <div className="p-5 flex flex-col flex-1 gap-5">
                      <div>
                        <p className={`text-xs font-bold uppercase tracking-wide mb-2 ${col.accent}`}>{p.name}</p>
                        <div className="flex items-end gap-1">
                          <span className="text-3xl font-extrabold text-foreground">${p.price}</span>
                          <span className="text-muted-foreground text-sm mb-0.5">/mo</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{p.credits.toLocaleString()} credits/month</p>
                      </div>

                      <ul className="space-y-2 flex-1">
                        {[
                          `${p.maxLeadsPerSearch} leads per search`,
                          'High-Quality B2B Data',
                          'Deep AI Enrichment',
                          p.canExportCSV    && 'CSV export',
                          p.canExportExcel  && 'Excel export',
                          p.canAccessAPI    && 'API access',
                          p.canWhiteLabel   && 'White label',
                          p.teamSeats === -1 ? 'Unlimited team seats' : p.teamSeats > 1 && `${p.teamSeats} team seats`,
                        ].filter(Boolean).map((feat) => (
                          <li key={String(feat)} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${col.accent}`} />
                            {feat}
                          </li>
                        ))}
                      </ul>

                      {isCurrent ? (
                        <Button variant="outline" disabled className="w-full text-sm font-semibold">
                          Current Plan
                        </Button>
                      ) : (
                        <Button
                          className="w-full text-sm font-semibold"
                          style={isHighlight ? { background: 'linear-gradient(135deg,#7c3aed,#9333ea)', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' } : {}}
                          variant={isHighlight ? 'default' : 'outline'}
                          onClick={() => handleCheckout('plan', key)}
                          disabled={!!loading}
                        >
                          {isLoading ? 'Redirecting…' : `Get ${p.name}`}
                          {!isLoading && <ArrowRight className="h-4 w-4 ml-1" />}
                        </Button>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* ── Cost reference ─────────────────────── */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
            </div>
            <h2 className="font-semibold text-sm">Credit cost reference</h2>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              {costItems.map(({ label, cost, icon: Icon, color, bg }) => (
                <div key={label} className="rounded-xl border bg-muted/30 p-4 flex flex-col gap-2 hover:bg-muted/50 transition-colors">
                  <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                    <Icon className={`h-4 w-4 ${color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{cost}</p>
                    <p className="text-xs text-muted-foreground leading-snug mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-100 px-4 py-3">
              <Sparkles className="h-4 w-4 text-violet-500 shrink-0" />
              <p className="text-sm text-violet-800">
                Fully enriched lead (Apollo/LinkedIn + AI Scraping) ={' '}
                <strong className="font-bold">2 credits</strong>
              </p>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  )
}
