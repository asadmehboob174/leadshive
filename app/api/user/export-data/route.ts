import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  users, credit_transactions, search_history,
  lead_lists, lead_list_items, leads,
} from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'

// GDPR Article 20 — data portability: return all data we hold about the user
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = session.user.id

  const [profile] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      plan: users.plan,
      credits: users.credits,
      credits_used: users.credits_used,
      company_name: users.company_name,
      created_at: users.created_at,
    })
    .from(users)
    .where(and(eq(users.id, userId), isNull(users.deleted_at)))

  if (!profile) return Response.json({ error: 'Account not found' }, { status: 404 })

  const [transactions, history, lists] = await Promise.all([
    db
      .select({
        id: credit_transactions.id,
        type: credit_transactions.type,
        amount: credit_transactions.amount,
        description: credit_transactions.description,
        created_at: credit_transactions.created_at,
      })
      .from(credit_transactions)
      .where(eq(credit_transactions.user_id, userId)),

    db
      .select({
        id: search_history.id,
        query: search_history.query,
        results_count: search_history.results_count,
        credits_used: search_history.credits_used,
        created_at: search_history.created_at,
      })
      .from(search_history)
      .where(eq(search_history.user_id, userId)),

    db
      .select({
        id: lead_lists.id,
        name: lead_lists.name,
        created_at: lead_lists.created_at,
      })
      .from(lead_lists)
      .where(eq(lead_lists.user_id, userId)),
  ])

  const export_data = {
    exported_at: new Date().toISOString(),
    profile,
    credit_transactions: transactions,
    search_history: history,
    lead_lists: lists,
  }

  return new Response(JSON.stringify(export_data, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="leadhive-data-export-${userId.slice(0, 8)}.json"`,
    },
  })
}
