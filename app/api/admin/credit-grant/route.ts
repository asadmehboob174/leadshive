import { auth } from '@/lib/auth'
import { addCredits } from '@/lib/credits'
import { db } from '@/lib/db'
import { audit_logs } from '@/lib/db/schema'
import { z } from 'zod'

const GrantSchema = z.object({
  userId: z.string().min(1),
  amount: z.number().int().min(1).max(10_000),
  reason: z.string().max(500).optional(),
})

// POST /api/admin/credit-grant
// Requires role='admin'. Grants credits to a user and logs to audit_logs.
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 })

  const json = await request.json().catch(() => null)
  const body = GrantSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }

  const { userId, amount, reason } = body.data

  try {
    const newBalance = await addCredits(
      userId,
      amount,
      reason ? `Admin grant: ${reason}` : 'Admin credit grant',
      `admin_grant:${session.user.id}:${Date.now()}`,
    )

    await db.insert(audit_logs).values({
      user_id: session.user.id,
      action: 'credit_grant',
      metadata: { targetUserId: userId, amount, reason },
    })

    return Response.json({ success: true, newBalance })
  } catch (err) {
    console.error('[admin/credit-grant]', err)
    return Response.json({ error: 'Failed to grant credits' }, { status: 500 })
  }
}
