import { db } from '@/lib/db'
import { users, credit_transactions } from '@/lib/db/schema'
import { ne, eq } from 'drizzle-orm'
import { PLANS, type PlanName } from '@/config/plans'

// Called by Trigger.dev on schedule: '0 0 1 * *' (1st of month 00:00 UTC)
// Protected by CRON_SECRET header so only Trigger.dev can call it.

export async function POST(request: Request) {
  const secret = request.headers.get('x-cron-secret')
  if (secret !== process.env.CRON_SECRET) {
    return new Response('Unauthorized', { status: 401 })
  }

  const paidPlans = ['starter', 'growth', 'pro', 'business'] as PlanName[]
  let resetCount = 0

  for (const plan of paidPlans) {
    const planConfig = PLANS[plan]
    if (!planConfig.monthlyReset) continue

    const planUsers = await db.query.users.findMany({
      where: (u, { eq, and, isNull }) => and(eq(u.plan, plan), isNull(u.deleted_at)),
      columns: { id: true },
    })

    for (const user of planUsers) {
      const refId = `monthly_reset:${plan}:${user.id}:${new Date().toISOString().slice(0, 7)}`

      await db.transaction(async (tx) => {
        const inserted = await tx
          .insert(credit_transactions)
          .values({
            user_id: user.id,
            type: 'monthly_reset',
            amount: planConfig.credits,
            description: `${planConfig.name} monthly credit reset`,
            reference_id: refId,
          })
          .onConflictDoNothing()
          .returning()

        if (inserted.length > 0) {
          await tx
            .update(users)
            .set({ credits: planConfig.credits, updated_at: new Date() })
            .where(eq(users.id, user.id))
          resetCount++
        }
      })
    }
  }

  return Response.json({ ok: true, resetCount })
}
