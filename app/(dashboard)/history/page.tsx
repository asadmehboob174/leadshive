import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { search_history } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { History, Search, RefreshCw, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { HistoryView } from '@/components/leads/history-view'

export const metadata: Metadata = {
  title: 'Search History | LeadHive',
}

export default async function HistoryPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const rows = await db
    .select({
      id: search_history.id,
      query: search_history.query,
      results_count: search_history.results_count,
      credits_used: search_history.credits_used,
      created_at: search_history.created_at,
    })
    .from(search_history)
    .where(eq(search_history.user_id, session.user.id))
    .orderBy(desc(search_history.created_at))
    .limit(100)

  return (
    <HistoryView
      entries={rows.map((r) => ({
        id: r.id,
        query: r.query as Record<string, unknown>,
        results_count: r.results_count ?? 0,
        credits_used: r.credits_used ?? 0,
        created_at: r.created_at?.toISOString() ?? null,
      }))}
    />
  )
}
