import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { leads, lead_lists, lead_list_items, users } from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { PLANS } from '@/config/plans'
import type { PlanName } from '@/config/plans'
import { redirect, notFound } from 'next/navigation'
import { ListDetailView } from '@/components/leads/list-detail-view'

type Props = { params: Promise<{ listId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { listId } = await params
  const list = await db.query.lead_lists.findFirst({
    where: (t, { eq }) => eq(t.id, listId),
    columns: { name: true },
  })
  return { title: list ? `${list.name} | LeadHive` : 'List | LeadHive' }
}

export default async function ListDetailPage({ params }: Props) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const { listId } = await params

  const list = await db.query.lead_lists.findFirst({
    where: (t, { eq }) => eq(t.id, listId),
  })

  if (!list || list.user_id !== session.user.id) notFound()

  const [user] = await db
    .select({ plan: users.plan })
    .from(users)
    .where(eq(users.id, session.user.id))

  const plan = PLANS[(user?.plan ?? 'free') as PlanName]

  const rows = await db
    .select({
      item_id: lead_list_items.id,
      status: lead_list_items.status,
      notes: lead_list_items.notes,
      added_at: lead_list_items.added_at,
      company_name: leads.company_name,
      company_domain: leads.company_domain,
      company_website: leads.company_website,
      company_linkedin: leads.company_linkedin,
      company_size: leads.company_size,
      company_industry: leads.company_industry,
      company_country: leads.company_country,
      company_city: leads.company_city,
      company_description: leads.company_description,
      person_name: leads.person_name,
      person_title: leads.person_title,
      person_linkedin: leads.person_linkedin,
      person_email: leads.person_email,
      email_verified: leads.email_verified,
      email_status: leads.email_status,
      email_confidence: leads.email_confidence,
      source: leads.source,
      source_url: leads.source_url,
    })
    .from(lead_list_items)
    .innerJoin(leads, eq(lead_list_items.lead_id, leads.id))
    .where(and(
      eq(lead_list_items.list_id, listId),
      isNull(lead_list_items.deleted_at),
      isNull(leads.deleted_at),
    ))
    .orderBy(lead_list_items.added_at)

  return (
    <ListDetailView
      list={{
        id: list.id,
        name: list.name,
        description: list.description,
        total_leads: list.total_leads ?? 0,
        created_at: list.created_at?.toISOString() ?? null,
      }}
      leads={rows.map((r) => ({
        item_id: r.item_id,
        status: r.status ?? 'new',
        added_at: r.added_at?.toISOString() ?? null,
        company_name: r.company_name,
        company_domain: r.company_domain ?? undefined,
        company_website: r.company_website ?? undefined,
        company_linkedin: r.company_linkedin ?? undefined,
        company_size: r.company_size ?? undefined,
        company_industry: r.company_industry ?? undefined,
        company_country: r.company_country ?? undefined,
        company_city: r.company_city ?? undefined,
        company_description: r.company_description ?? undefined,
        person_name: r.person_name ?? undefined,
        person_title: r.person_title ?? undefined,
        person_linkedin: r.person_linkedin ?? undefined,
        person_email: r.person_email ?? undefined,
        email_verified: r.email_verified ?? undefined,
        email_status: r.email_status ?? undefined,
        email_confidence: r.email_confidence ?? undefined,
        source: r.source ?? undefined,
        source_url: r.source_url ?? undefined,
      }))}
      canExportCSV={plan.canExportCSV}
    />
  )
}
