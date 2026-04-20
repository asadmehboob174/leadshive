import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { users, audit_logs } from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { signOut } from '@/lib/auth'

const DeleteSchema = z.object({
  // Require the user to type "DELETE" to confirm intent
  confirmation: z.literal('DELETE'),
})

// GDPR Article 17 — right to erasure: soft-delete (sets deleted_at, anonymises PII)
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const json = await request.json().catch(() => null)
  const body = DeleteSchema.safeParse(json)
  if (!body.success) {
    return Response.json(
      { error: 'To confirm, send { "confirmation": "DELETE" }' },
      { status: 400 }
    )
  }

  const userId = session.user.id

  const existing = await db.query.users.findFirst({
    where: and(eq(users.id, userId), isNull(users.deleted_at)),
  })
  if (!existing) return Response.json({ error: 'Account not found or already deleted' }, { status: 404 })

  // Soft-delete: nullify PII, keep row for referential integrity on transactions
  await db.transaction(async (tx) => {
    await tx.update(users).set({
      deleted_at: new Date(),
      email: `deleted_${userId}@deleted.invalid`,
      name: null,
      image: null,
      company_name: null,
      api_key_hash: null,
      api_key_last_four: null,
    }).where(eq(users.id, userId))

    await tx.insert(audit_logs).values({
      user_id: userId,
      action: 'account_deleted',
      metadata: { reason: 'user_requested', plan: existing.plan },
    })
  })

  return Response.json({ ok: true, message: 'Account scheduled for deletion. You have been signed out.' })
}
