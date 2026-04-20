import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { leads, lead_lists, lead_list_items, users } from '@/lib/db/schema'
import { eq, and, isNull, count } from 'drizzle-orm'
import { PLANS } from '@/config/plans'
import type { PlanName } from '@/config/plans'
import { z } from 'zod'
import type { Lead } from '@/types/lead'

const SaveSchema = z.object({
  leads: z.array(z.object({
    company_name: z.string().min(1),
    company_domain: z.string().optional(),
    company_website: z.string().optional(),
    company_linkedin: z.string().optional(),
    company_size: z.string().optional(),
    company_industry: z.string().optional(),
    company_country: z.string().optional(),
    company_city: z.string().optional(),
    company_description: z.string().optional(),
    person_name: z.string().optional(),
    person_title: z.string().optional(),
    person_linkedin: z.string().optional(),
    person_email: z.string().optional(),
    email_verified: z.boolean().optional(),
    email_status: z.string().optional(),
    email_confidence: z.number().optional(),
    source: z.string().optional(),
    source_url: z.string().optional(),
  })).min(1).max(250),
  listId: z.string().uuid().optional(),
  listName: z.string().min(1).max(100).optional(),
}).refine((d) => d.listId || d.listName, {
  message: 'Provide either listId or listName',
})

export async function POST(request: Request) {
  // RULE AUTH-2: session server-side only
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const json = await request.json().catch(() => null)
  const body = SaveSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }

  const { leads: incomingLeads, listId, listName } = body.data
  const userId = session.user.id

  const [user] = await db
    .select({ plan: users.plan })
    .from(users)
    .where(eq(users.id, userId))

  if (!user) return Response.json({ error: 'User not found' }, { status: 404 })

  const plan = PLANS[(user.plan ?? 'free') as PlanName]

  // Check maxSavedLists when creating a new list
  if (listName && !listId && plan.maxSavedLists !== -1) {
    const [{ value: listCount }] = await db
      .select({ value: count() })
      .from(lead_lists)
      .where(and(eq(lead_lists.user_id, userId)))

    if (listCount >= plan.maxSavedLists) {
      return Response.json(
        { error: `${plan.name} plan allows ${plan.maxSavedLists} saved list(s). Upgrade to save more.`, code: 'LIST_LIMIT_REACHED' },
        { status: 403 },
      )
    }
  }

  return db.transaction(async (tx) => {
    // Resolve or create the target list
    let targetListId: string

    if (listId) {
      const [existing] = await tx
        .select({ id: lead_lists.id, user_id: lead_lists.user_id })
        .from(lead_lists)
        .where(eq(lead_lists.id, listId))

      if (!existing || existing.user_id !== userId) {
        return Response.json({ error: 'List not found' }, { status: 404 })
      }
      targetListId = existing.id
    } else {
      // RULE DB-6: use .returning()
      const [newList] = await tx
        .insert(lead_lists)
        .values({ user_id: userId, name: listName!, total_leads: 0 })
        .returning({ id: lead_lists.id })

      targetListId = newList.id
    }

    // Upsert each lead into the leads table, then add to list
    let savedCount = 0

    for (const incoming of incomingLeads) {
      const [newLead] = await tx
        .insert(leads)
        .values({
          company_name: incoming.company_name,
          company_domain: incoming.company_domain,
          company_website: incoming.company_website,
          company_linkedin: incoming.company_linkedin,
          company_size: incoming.company_size,
          company_industry: incoming.company_industry,
          company_country: incoming.company_country,
          company_city: incoming.company_city,
          company_description: incoming.company_description,
          person_name: incoming.person_name,
          person_title: incoming.person_title,
          person_linkedin: incoming.person_linkedin,
          person_email: incoming.person_email,
          email_verified: incoming.email_verified ?? false,
          email_status: incoming.email_status,
          email_confidence: incoming.email_confidence,
          source: incoming.source ?? 'google',
          source_url: incoming.source_url,
        })
        .returning({ id: leads.id })

      // RULE DB-5: soft delete only — onConflictDoNothing handles duplicate list items
      await tx
        .insert(lead_list_items)
        .values({ list_id: targetListId, lead_id: newLead.id, status: 'new' })
        .onConflictDoNothing()

      savedCount++
    }

    // Update total_leads count
    const [{ value: newTotal }] = await tx
      .select({ value: count() })
      .from(lead_list_items)
      .where(and(eq(lead_list_items.list_id, targetListId), isNull(lead_list_items.deleted_at)))

    await tx
      .update(lead_lists)
      .set({ total_leads: newTotal, updated_at: new Date() })
      .where(eq(lead_lists.id, targetListId))

    return Response.json({ ok: true, listId: targetListId, savedCount })
  })
}

// DELETE /api/leads/save — soft-delete lead_list_items (RULE DB-5)
export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const json = await request.json().catch(() => null)
  const body = z.object({
    itemIds: z.array(z.string().uuid()).min(1).max(250),
    listId: z.string().uuid(),
  }).safeParse(json)

  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }

  // Verify list belongs to this user
  const [list] = await db
    .select({ user_id: lead_lists.user_id })
    .from(lead_lists)
    .where(eq(lead_lists.id, body.data.listId))

  if (!list || list.user_id !== session.user.id) {
    return Response.json({ error: 'List not found' }, { status: 404 })
  }

  // RULE DB-5: soft delete — set deleted_at, never hard delete
  for (const itemId of body.data.itemIds) {
    await db
      .update(lead_list_items)
      .set({ deleted_at: new Date() })
      .where(and(
        eq(lead_list_items.id, itemId),
        eq(lead_list_items.list_id, body.data.listId),
        isNull(lead_list_items.deleted_at),
      ))
  }

  return Response.json({ ok: true, removedCount: body.data.itemIds.length })
}

// GET /api/leads/save?userId — list all lead_lists for current user
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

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
    .where(and(eq(lead_lists.user_id, session.user.id)))
    .orderBy(lead_lists.updated_at)

  return Response.json({ lists })
}
