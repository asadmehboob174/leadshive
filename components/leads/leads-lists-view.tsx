'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { FolderOpen, Plus, Users, Calendar, ArrowRight, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

type LeadList = {
  id: string
  name: string
  description: string | null
  total_leads: number | null
  created_at: string | null
  updated_at: string | null
}

type Props = {
  lists: LeadList[]
  maxSavedLists: number
  planName: string
}

const CARD_COLORS = [
  { from: 'from-violet-500', to: 'to-purple-600', bg: 'bg-violet-50', border: 'border-violet-100', text: 'text-violet-700' },
  { from: 'from-blue-500',   to: 'to-cyan-600',   bg: 'bg-blue-50',   border: 'border-blue-100',   text: 'text-blue-700' },
  { from: 'from-emerald-500',to: 'to-teal-600',   bg: 'bg-emerald-50',border: 'border-emerald-100',text: 'text-emerald-700' },
  { from: 'from-amber-500',  to: 'to-orange-600', bg: 'bg-amber-50',  border: 'border-amber-100',  text: 'text-amber-700' },
  { from: 'from-pink-500',   to: 'to-rose-600',   bg: 'bg-pink-50',   border: 'border-pink-100',   text: 'text-pink-700' },
  { from: 'from-indigo-500', to: 'to-blue-600',   bg: 'bg-indigo-50', border: 'border-indigo-100', text: 'text-indigo-700' },
]

const container = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { staggerChildren: 0.07 } },
}
const card = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
}

export function LeadsListsView({ lists, maxSavedLists, planName }: Props) {
  const atLimit = maxSavedLists !== -1 && lists.length >= maxSavedLists

  return (
    <div className="min-h-full bg-muted/20">
      {/* Header */}
      <div className="border-b bg-background/80 backdrop-blur px-6 h-16 flex items-center sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-6xl mx-auto w-full">
          <div>
            <h1 className="text-[15px] font-bold leading-tight">My Lead Lists</h1>
            <p className="text-xs text-muted-foreground leading-tight">
              {lists.length} list{lists.length !== 1 ? 's' : ''}
              {maxSavedLists !== -1 ? ` · ${maxSavedLists - lists.length} slots remaining on ${planName}` : ' · Unlimited'}
            </p>
          </div>
          {atLimit ? (
            <Link href="/credits">
              <Button variant="outline" size="sm" className="border-amber-200 text-amber-700 hover:bg-amber-50">
                Upgrade to add more
              </Button>
            </Link>
          ) : (
            <Link href="/search">
              <Button className="gap-2 shadow-sm shadow-primary/20">
                <Plus className="h-4 w-4" />
                New Search
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Limit bar */}
        {maxSavedLists !== -1 && (
          <div className="relative overflow-hidden mb-6 rounded-2xl border border-violet-200/60 flex items-center gap-4 px-6 py-5 shadow-sm"
            style={{ background: 'linear-gradient(135deg,#f5f3ff 0%,#ede9fe 50%,#faf5ff 100%)' }}
          >
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-20"
              style={{ background: 'radial-gradient(circle,#7c3aed,transparent)' }} />
            <div className="absolute -right-2 bottom-0 w-24 h-24 rounded-full opacity-10"
              style={{ background: 'radial-gradient(circle,#a855f7,transparent)' }} />

            <div className="flex-1 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-violet-900">Lists used</span>
                <span className="text-sm font-bold text-violet-700">{lists.length} / {maxSavedLists}</span>
              </div>
              <div className="h-2 rounded-full bg-violet-200/50 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-700"
                  style={{ width: `${Math.min((lists.length / maxSavedLists) * 100, 100)}%` }}
                />
              </div>
            </div>
            {atLimit && (
              <Badge className="shrink-0 relative z-10 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100">
                Limit reached
              </Badge>
            )}
          </div>
        )}

        {/* Empty state */}
        {lists.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-3xl bg-muted flex items-center justify-center mb-6">
              <FolderOpen className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-lg font-bold mb-2">No lead lists yet</h3>
            <p className="text-muted-foreground mb-8 max-w-sm text-sm leading-relaxed">
              Run a search and save leads to a named list to start building your prospect database.
            </p>
            <Link href="/search">
              <Button className="gap-2">
                <Search className="h-4 w-4" />
                Search for Leads
              </Button>
            </Link>
          </div>
        ) : (
          <motion.div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {lists.map((list, i) => {
              const color = CARD_COLORS[i % CARD_COLORS.length]
              const initials = list.name.slice(0, 2).toUpperCase()

              return (
                <motion.div key={list.id} variants={card}>
                  <Link href={`/leads/${list.id}`} className="block group h-full">
                    <div className="h-full rounded-2xl border bg-card hover:shadow-lg hover:shadow-black/5 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">

                      {/* Card top accent */}
                      <div className={`h-1.5 bg-gradient-to-r ${color.from} ${color.to}`} />

                      <div className="p-5">
                        {/* Header row */}
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color.from} ${color.to} flex items-center justify-center text-white text-sm font-bold shadow-sm shrink-0`}>
                            {initials}
                          </div>
                          <div className={`px-2.5 py-1 rounded-full text-xs font-semibold ${color.bg} ${color.text} border ${color.border}`}>
                            {list.total_leads ?? 0} leads
                          </div>
                        </div>

                        {/* Name */}
                        <h3 className="font-semibold text-base group-hover:text-primary transition-colors truncate mb-1">
                          {list.name}
                        </h3>
                        {list.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{list.description}</p>
                        )}

                        {/* Footer */}
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {list.total_leads ?? 0}
                            </span>
                            {list.updated_at && (
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(list.updated_at).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>
    </div>
  )
}
