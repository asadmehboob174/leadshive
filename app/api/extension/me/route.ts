import { verifyApiKey } from '@/lib/auth-extension'
import { extensionRatelimit } from '@/lib/cache'
import { db } from '@/lib/db'
import { lead_list_items, leads } from '@/lib/db/schema'
import { eq, desc, isNull } from 'drizzle-orm'

// GET /api/extension/me
// Returns credit balance + plan + 5 recent saves for the extension popup.
// Auth: Bearer lh_... API key (RULE AUTH-2 — NEVER mix session + API-key auth)
export async function GET(request: Request) {
  const user = await verifyApiKey(request.headers.get('Authorization'))
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { success } = await extensionRatelimit.limit(`me:${user.id}`)
  if (!success) return Response.json({ error: 'Rate limited' }, { status: 429 })

  // Fetch 5 most recent saved leads for this user
  const recentItems = await db
    .select({
      id: leads.id,
      company_name: leads.company_name,
      person_name: leads.person_name,
      person_title: leads.person_title,
      person_email: leads.person_email,
    })
    .from(lead_list_items)
    .innerJoin(leads, eq(lead_list_items.lead_id, leads.id))
    .where(isNull(lead_list_items.deleted_at))
    .orderBy(desc(lead_list_items.added_at))
    .limit(5)

  return Response.json({
    credits: user.credits,
    plan: user.plan ?? 'free',
    recentSaves: recentItems,
  })
}
