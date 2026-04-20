'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  History, RefreshCw, Search, Clock, Zap,
  Globe, Building2, Users, CheckCircle2, ChevronRight,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type HistoryEntry = {
  id: string
  query: Record<string, unknown>
  results_count: number
  credits_used: number
  created_at: string | null
}

type Props = { entries: HistoryEntry[] }

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show:  { opacity: 1, y: 0, transition: { duration: 0.22 } },
}

function formatQuery(query: Record<string, unknown>): string {
  const parts: string[] = []
  if (Array.isArray(query.industry) && query.industry.length > 0) {
    parts.push(query.industry.slice(0, 2).join(', '))
  }
  if (Array.isArray(query.country) && query.country.length > 0) {
    parts.push(`in ${query.country.join(', ')}`)
  }
  if (Array.isArray(query.jobTitles) && query.jobTitles.length > 0) {
    parts.push(`· ${query.jobTitles.slice(0, 2).join(', ')}`)
  }
  return parts.join(' ') || 'Custom search'
}

function getIndustry(query: Record<string, unknown>): string {
  if (Array.isArray(query.industry) && query.industry.length > 0) {
    return query.industry.slice(0, 2).join(', ')
  }
  return 'Custom'
}

function getCountries(query: Record<string, unknown>): string[] {
  if (Array.isArray(query.country)) return query.country as string[]
  return []
}

function getJobTitles(query: Record<string, unknown>): string[] {
  if (Array.isArray(query.jobTitles)) return query.jobTitles as string[]
  return []
}

function getSources(query: Record<string, unknown>): string[] {
  if (Array.isArray(query.sources)) return query.sources as string[]
  return ['Google']
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function getDateLabel(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const days = Math.floor(diff / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return 'This week'
  if (days < 30) return 'This month'
  return 'Older'
}

const industryColors: Record<string, string> = {
  'Real Estate':          'from-blue-500 to-cyan-500',
  'Cleaning Services':    'from-emerald-500 to-teal-500',
  'Hospitality':          'from-amber-500 to-orange-500',
  'Manufacturing':        'from-slate-500 to-gray-600',
  'Healthcare':           'from-red-500 to-pink-500',
  'Technology':           'from-violet-500 to-purple-600',
  'Finance':              'from-green-500 to-emerald-600',
}

function getIndustryColor(query: Record<string, unknown>): string {
  if (Array.isArray(query.industry) && query.industry.length > 0) {
    const key = Object.keys(industryColors).find(k =>
      (query.industry as string[]).some(i => i.toLowerCase().includes(k.toLowerCase()))
    )
    if (key) return industryColors[key]
  }
  return 'from-violet-500 to-purple-600'
}

export function HistoryView({ entries }: Props) {
  const router = useRouter()

  function repeatSearch(query: Record<string, unknown>) {
    const params = new URLSearchParams({ q: JSON.stringify(query) })
    router.push(`/search?${params.toString()}`)
  }

  const totalResults = entries.reduce((s, e) => s + e.results_count, 0)
  const totalCredits = entries.reduce((s, e) => s + e.credits_used, 0)
  const cachedCount  = entries.filter(e => e.credits_used === 0).length

  // Group entries by date label
  const groups: Record<string, HistoryEntry[]> = {}
  for (const entry of entries) {
    const label = entry.created_at ? getDateLabel(entry.created_at) : 'Older'
    if (!groups[label]) groups[label] = []
    groups[label].push(entry)
  }
  const groupOrder = ['Today', 'Yesterday', 'This week', 'This month', 'Older']
  const sortedGroups = groupOrder.filter(g => groups[g])

  return (
    <div className="min-h-full bg-muted/20">

      {/* Header */}
      <div className="border-b bg-background/80 backdrop-blur px-6 h-16 flex items-center sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-5xl mx-auto w-full">
          <div>
            <h1 className="text-[15px] font-bold text-foreground leading-tight">Search History</h1>
            <p className="text-xs text-muted-foreground leading-tight">
              {entries.length} searches · {totalResults.toLocaleString()} leads found
            </p>
          </div>
          <Link href="/search">
            <Button className="gap-2 shadow-sm shadow-primary/20" size="sm">
              <Search className="h-3.5 w-3.5" />
              New Search
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">

        {entries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center mb-5">
              <History className="h-10 w-10 text-violet-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">No searches yet</h3>
            <p className="text-muted-foreground mb-6 max-w-xs">
              Run your first search to discover B2B leads — your history will appear here.
            </p>
            <Link href="/search">
              <Button className="gap-2">
                <Search className="h-4 w-4" />
                Start searching
              </Button>
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {[
                {
                  label: 'Total Searches',
                  value: entries.length,
                  icon: History,
                  gradient: 'from-violet-50 to-purple-50 border-violet-100',
                  iconBg: 'bg-violet-100',
                  iconColor: 'text-violet-600',
                  valueColor: 'text-foreground',
                },
                {
                  label: 'Leads Found',
                  value: totalResults.toLocaleString(),
                  icon: Users,
                  gradient: 'from-blue-50 to-cyan-50 border-blue-100',
                  iconBg: 'bg-blue-100',
                  iconColor: 'text-blue-600',
                  valueColor: 'text-foreground',
                },
                {
                  label: 'Credits Used',
                  value: totalCredits.toLocaleString(),
                  icon: Zap,
                  gradient: 'from-amber-50 to-orange-50 border-amber-100',
                  iconBg: 'bg-amber-100',
                  iconColor: 'text-amber-600',
                  valueColor: 'text-foreground',
                },
                {
                  label: 'Cache Hits',
                  value: cachedCount,
                  icon: CheckCircle2,
                  gradient: 'from-emerald-50 to-teal-50 border-emerald-100',
                  iconBg: 'bg-emerald-100',
                  iconColor: 'text-emerald-600',
                  valueColor: 'text-foreground',
                },
              ].map(({ label, value, icon: Icon, gradient, iconBg, iconColor, valueColor }) => (
                <div key={label} className={`rounded-2xl p-4 border bg-gradient-to-br ${gradient}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</span>
                    <div className={`w-7 h-7 rounded-lg ${iconBg} flex items-center justify-center`}>
                      <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
                    </div>
                  </div>
                  <p className={`text-2xl font-bold ${valueColor}`}>{value}</p>
                </div>
              ))}
            </motion.div>

            {/* Grouped history */}
            <motion.div
              className="space-y-6"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {sortedGroups.map((groupLabel) => (
                <div key={groupLabel}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                      {groupLabel}
                    </span>
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">{groups[groupLabel].length}</span>
                  </div>

                  <div className="rounded-2xl border bg-card overflow-hidden">
                    {groups[groupLabel].map((entry, idx) => {
                      const countries = getCountries(entry.query)
                      const jobTitles = getJobTitles(entry.query)
                      const sources   = getSources(entry.query)
                      const color     = getIndustryColor(entry.query)
                      const industry  = getIndustry(entry.query)
                      const initials  = industry.slice(0, 2).toUpperCase()
                      const isLast    = idx === groups[groupLabel].length - 1

                      return (
                        <motion.div
                          key={entry.id}
                          variants={itemVariants}
                          className={`flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors group ${!isLast ? 'border-b' : ''}`}
                        >
                          {/* Industry icon */}
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0 text-white text-[11px] font-bold shadow-sm`}>
                            {initials}
                          </div>

                          {/* Main content */}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate mb-1">
                              {formatQuery(entry.query)}
                            </p>
                            <div className="flex items-center gap-2 flex-wrap">
                              {/* Time */}
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {entry.created_at ? timeAgo(entry.created_at) : '—'}
                              </span>

                              {countries.length > 0 && (
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Globe className="h-3 w-3" />
                                  {countries.join(', ')}
                                </span>
                              )}

                              {jobTitles.length > 0 && (
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Users className="h-3 w-3" />
                                  {jobTitles.slice(0, 2).join(', ')}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Badges */}
                          <div className="hidden sm:flex items-center gap-2 shrink-0">
                            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                              {entry.results_count} results
                            </span>
                            {entry.credits_used === 0 ? (
                              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                                Free
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
                                <Zap className="h-3 w-3" />
                                {entry.credits_used}
                              </span>
                            )}
                            {sources.map(src => (
                              <span key={src} className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-600">
                                <Building2 className="h-3 w-3" />
                                {src}
                              </span>
                            ))}
                          </div>

                          {/* Repeat button */}
                          <button
                            onClick={() => repeatSearch(entry.query)}
                            className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-violet-600 px-3 py-1.5 rounded-lg hover:bg-violet-50 transition-all opacity-0 group-hover:opacity-100"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Repeat</span>
                          </button>

                          <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0 group-hover:text-muted-foreground transition-colors" />
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </motion.div>
          </>
        )}
      </div>
    </div>
  )
}
