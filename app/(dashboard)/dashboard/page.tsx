import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { search_history, lead_lists } from '@/lib/db/schema'
import { eq, and, gte, desc, count } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { PLANS } from '@/config/plans'
import type { PlanName } from '@/config/plans'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Search, Users, List, Zap, Clock, RefreshCw, ArrowRight,
  TrendingUp, BookMarked, CreditCard, Sparkles,
} from 'lucide-react'

export const metadata: Metadata = { title: 'Dashboard | LeadHive' }

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const [[{ leadsThisMonth }], [{ savedListsCount }], recentSearches, recentLists] =
    await Promise.all([
      db.select({ leadsThisMonth: sql<number>`coalesce(sum(${search_history.results_count}), 0)`.mapWith(Number) })
        .from(search_history)
        .where(and(eq(search_history.user_id, session.user.id), gte(search_history.created_at, startOfMonth))),
      db.select({ savedListsCount: count() })
        .from(lead_lists)
        .where(eq(lead_lists.user_id, session.user.id)),
      db.select({ id: search_history.id, query: search_history.query, results_count: search_history.results_count, credits_used: search_history.credits_used, created_at: search_history.created_at })
        .from(search_history)
        .where(eq(search_history.user_id, session.user.id))
        .orderBy(desc(search_history.created_at))
        .limit(5),
      db.select({ id: lead_lists.id, name: lead_lists.name, total_leads: lead_lists.total_leads, updated_at: lead_lists.updated_at })
        .from(lead_lists)
        .where(eq(lead_lists.user_id, session.user.id))
        .orderBy(desc(lead_lists.updated_at))
        .limit(4),
    ])

  const plan = PLANS[(session.user.plan ?? 'free') as PlanName]
  const creditsPercent = Math.round((session.user.credits / plan.credits) * 100)
  const creditsLow = creditsPercent < 20

  function formatQuery(query: unknown): string {
    if (!query || typeof query !== 'object') return 'Search'
    const q = query as Record<string, unknown>
    const parts: string[] = []
    if (Array.isArray(q.industry) && q.industry.length > 0) parts.push(q.industry.slice(0, 2).join(', '))
    if (Array.isArray(q.country) && q.country.length > 0) parts.push(`in ${q.country.join(', ')}`)
    return parts.join(' ') || 'Custom search'
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = session.user.name?.split(' ')[0] ?? 'there'

  return (
    <div className="min-h-full bg-muted/20">
      {/* Top header bar */}
      <div className="border-b bg-background/80 backdrop-blur px-6 h-16 flex items-center sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-6xl mx-auto w-full">
          <div>
            <h1 className="text-[15px] font-bold text-foreground leading-tight">{greeting}, {firstName} 👋</h1>
            <p className="text-xs text-muted-foreground leading-tight">Here&apos;s what&apos;s happening with your leads</p>
          </div>
          <Link href="/search">
            <Button className="gap-2 shadow-sm shadow-primary/20" size="sm">
              <Search className="h-3.5 w-3.5" />
              New Search
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* Low credits banner */}
        {creditsLow && (
          <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <Zap className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-900">Running low on credits</p>
                <p className="text-xs text-amber-700">You have {session.user.credits} credits left — top up to keep searching</p>
              </div>
            </div>
            <Link href="/credits">
              <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white border-0 shrink-0">
                Buy Credits
              </Button>
            </Link>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {/* Credits card */}
          <div className={`rounded-2xl p-5 border ${creditsLow ? 'bg-gradient-to-br from-red-50 to-orange-50 border-red-100' : 'bg-gradient-to-br from-violet-50 to-purple-50 border-violet-100'}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Credits</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${creditsLow ? 'bg-red-100' : 'bg-violet-100'}`}>
                <Zap className={`h-4 w-4 ${creditsLow ? 'text-red-500' : 'text-violet-600'}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{session.user.credits.toLocaleString()}</p>
            <div className="h-1.5 rounded-full bg-white/70 overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all ${creditsLow ? 'bg-red-400' : 'bg-violet-500'}`}
                style={{ width: `${Math.min(creditsPercent, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {plan.monthlyReset ? `${creditsPercent}% left · resets monthly` : 'No monthly reset'}
            </p>
          </div>

          {/* Leads this month */}
          <div className="rounded-2xl p-5 border bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Leads Found</span>
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{leadsThisMonth.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">This month</p>
          </div>

          {/* Saved lists */}
          <div className="rounded-2xl p-5 border bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Saved Lists</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <BookMarked className="h-4 w-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{savedListsCount.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">
              {plan.maxSavedLists === -1 ? 'Unlimited' : `${savedListsCount} / ${plan.maxSavedLists} lists`}
            </p>
          </div>

          {/* Plan */}
          <div className="rounded-2xl p-5 border bg-gradient-to-br from-slate-50 to-gray-50 border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Plan</span>
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-slate-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground mb-1 capitalize">{plan.name}</p>
            <Link href="/credits" className="text-xs text-primary hover:underline font-medium">
              {plan.price === 0 ? 'Upgrade plan →' : `$${plan.price}/month`}
            </Link>
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { href: '/search',  icon: Search,    label: 'Search Leads',  color: 'hover:border-violet-200 hover:bg-violet-50' },
              { href: '/leads',   icon: List,      label: 'My Lists',      color: 'hover:border-emerald-200 hover:bg-emerald-50' },
              { href: '/history', icon: Clock,     label: 'History',       color: 'hover:border-blue-200 hover:bg-blue-50' },
              { href: '/credits', icon: CreditCard,label: 'Buy Credits',   color: 'hover:border-amber-200 hover:bg-amber-50' },
            ].map(({ href, icon: Icon, label, color }) => (
              <Link key={href} href={href}>
                <div className={`flex items-center gap-3 rounded-xl border bg-card px-4 py-3.5 transition-all cursor-pointer ${color}`}>
                  <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom grid */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Recent Searches */}
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Search className="h-3.5 w-3.5 text-primary" />
                </div>
                <h2 className="font-semibold text-sm">Recent Searches</h2>
              </div>
              <Link href="/history" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {recentSearches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Search className="h-7 w-7 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-sm mb-1">No searches yet</p>
                <p className="text-xs text-muted-foreground mb-4">Run your first search to find B2B leads</p>
                <Link href="/search"><Button size="sm">Start Searching</Button></Link>
              </div>
            ) : (
              <div className="divide-y">
                {recentSearches.map((s) => (
                  <div key={s.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/30 transition-colors group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <Search className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{formatQuery(s.query)}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          <span>{s.created_at ? new Date(s.created_at).toLocaleDateString() : '—'}</span>
                          <span>·</span>
                          <span>{s.results_count} results</span>
                          {s.credits_used === 0 && (
                            <span className="text-emerald-600 font-medium">cached</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Link href={`/search?q=${encodeURIComponent(JSON.stringify(s.query))}`}>
                      <button className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors opacity-0 group-hover:opacity-100">
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Lists */}
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <BookMarked className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <h2 className="font-semibold text-sm">Saved Lists</h2>
              </div>
              <Link href="/leads" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {recentLists.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <BookMarked className="h-7 w-7 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-sm mb-1">No saved lists yet</p>
                <p className="text-xs text-muted-foreground">Save leads from search results to build lists</p>
              </div>
            ) : (
              <div className="divide-y">
                {recentLists.map((l, i) => {
                  const colors = [
                    'from-violet-500 to-purple-600',
                    'from-blue-500 to-cyan-600',
                    'from-emerald-500 to-teal-600',
                    'from-amber-500 to-orange-600',
                  ]
                  return (
                    <Link key={l.id} href={`/leads/${l.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/30 transition-colors group">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${colors[i % colors.length]} flex items-center justify-center shrink-0 text-white text-[10px] font-bold`}>
                          {l.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{l.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {l.total_leads ?? 0} leads · {l.updated_at ? new Date(l.updated_at).toLocaleDateString() : '—'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {l.total_leads ?? 0}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
