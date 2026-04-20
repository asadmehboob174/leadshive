import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { lead_lists } from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { PLANS } from '@/config/plans'
import type { PlanName } from '@/config/plans'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FolderOpen, Plus, List } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LeadsListsView } from '@/components/leads/leads-lists-view'

export const metadata: Metadata = {
  title: 'My Leads | LeadHive',
}

export default async function LeadsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const plan = PLANS[(session.user.plan ?? 'free') as PlanName]

  const lists = await db
    .select({
      id: lead_lists.id,
      name: lead_lists.name,
      description: lead_lists.description,
      total_leads: lead_lists.total_leads,
      created_at: lead_lists.created_at,
      updated_at: lead_lists.updated_at,
    })
    .from(lead_lists)
    .where(eq(lead_lists.user_id, session.user.id))
    .orderBy(lead_lists.updated_at)

  return (
    <LeadsListsView
      lists={lists.map((l) => ({
        ...l,
        created_at: l.created_at?.toISOString() ?? null,
        updated_at: l.updated_at?.toISOString() ?? null,
      }))}
      maxSavedLists={plan.maxSavedLists}
      planName={plan.name}
    />
  )
}
