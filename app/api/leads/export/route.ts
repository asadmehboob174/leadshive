import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { leads, lead_lists, lead_list_items, users } from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { PLANS } from '@/config/plans'
import type { PlanName } from '@/config/plans'
import * as XLSX from 'xlsx'

function toXLSX(rows: Record<string, unknown>[]): Buffer {
  const ws = XLSX.utils.json_to_sheet(rows)

  // Auto-fit column widths based on max content length
  const headers = Object.keys(rows[0] ?? {})
  ws['!cols'] = headers.map((h) => {
    const maxLen = rows.reduce((max, row) => {
      const val = row[h] ?? ''
      return Math.max(max, String(val).length)
    }, h.length)
    return { wch: Math.min(maxLen + 2, 80) }
  })

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Leads')
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }))
}

export async function GET(request: Request) {
  // RULE AUTH-2: session server-side only
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const listId = searchParams.get('listId')

  if (!listId) {
    return Response.json({ error: 'listId is required' }, { status: 400 })
  }

  const [user] = await db
    .select({ plan: users.plan })
    .from(users)
    .where(eq(users.id, session.user.id))

  if (!user) return Response.json({ error: 'User not found' }, { status: 404 })

  const plan = PLANS[(user.plan ?? 'free') as PlanName]

  // Free plan cannot export
  if (!plan.canExportCSV) {
    return Response.json(
      { error: 'CSV export requires Starter plan or higher.', code: 'UPGRADE_REQUIRED' },
      { status: 403 },
    )
  }

  // Verify list belongs to this user
  const [list] = await db
    .select({ id: lead_lists.id, name: lead_lists.name, user_id: lead_lists.user_id })
    .from(lead_lists)
    .where(eq(lead_lists.id, listId))

  if (!list || list.user_id !== session.user.id) {
    return Response.json({ error: 'List not found' }, { status: 404 })
  }

  // Fetch leads in this list (excluding soft-deleted items)
  const rows = await db
    .select({
      company_name: leads.company_name,
      company_domain: leads.company_domain,
      company_website: leads.company_website,
      company_country: leads.company_country,
      company_city: leads.company_city,
      company_industry: leads.company_industry,
      company_size: leads.company_size,
      person_name: leads.person_name,
      person_title: leads.person_title,
      person_email: leads.person_email,
      email_confidence: leads.email_confidence,
      email_status: leads.email_status,
      source: leads.source,
      company_linkedin: leads.company_linkedin,
      person_linkedin: leads.person_linkedin,
      status: lead_list_items.status,
      notes: lead_list_items.notes,
      added_at: lead_list_items.added_at,
    })
    .from(lead_list_items)
    .innerJoin(leads, eq(lead_list_items.lead_id, leads.id))
    .where(and(
      eq(lead_list_items.list_id, listId),
      isNull(lead_list_items.deleted_at),
      isNull(leads.deleted_at),
    ))
    .orderBy(lead_list_items.added_at)

  const xlsx = toXLSX(rows as Record<string, unknown>[])
  const filename = `${list.name.replace(/[^a-z0-9]/gi, '_')}_leads.xlsx`

  return new Response(xlsx, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
