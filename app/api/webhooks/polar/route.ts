import { validateEvent, WebhookVerificationError } from '@polar-sh/sdk/webhooks'
import { db } from '@/lib/db'
import { users, credit_transactions, subscriptions } from '@/lib/db/schema'
import { eq, sql } from 'drizzle-orm'
import { getPlanFromProductId } from '@/lib/payments/polar'
import { sendPaymentConfirmationEmail } from '@/lib/email/resend'
import { PLANS, type PlanName } from '@/config/plans'

// RULE SEC-4: always verify webhook signature
// RULE PAY-2: idempotent via reference_id UNIQUE + onConflictDoNothing

export async function POST(request: Request) {
  const body = await request.text()
  const headers: Record<string, string> = {}
  request.headers.forEach((v, k) => { headers[k] = v })

  let event
  try {
    event = validateEvent(body, headers, process.env.POLAR_WEBHOOK_SECRET!)
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      return new Response('Unauthorized', { status: 401 })
    }
    return new Response('Bad Request', { status: 400 })
  }

  try {
    if (event.type === 'order.created' || event.type === 'order.paid') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const order = (event as any).data
      const metadata = order.metadata as Record<string, string> | undefined
      const userId = metadata?.userId
      const creditsStr = metadata?.credits

      // Only process one-time credit pack purchases (not subscription billing)
      if (userId && creditsStr) {
        const credits = parseInt(creditsStr, 10)
        if (!isNaN(credits) && credits > 0) {
          await db.transaction(async (tx) => {
            const inserted = await tx
              .insert(credit_transactions)
              .values({
                user_id: userId,
                type: 'purchase',
                amount: credits,
                description: `Credit pack purchase (${metadata?.packId ?? 'pack'})`,
                reference_id: order.id,
              })
              .onConflictDoNothing()
              .returning()

            if (inserted.length > 0) {
              await tx
                .update(users)
                .set({ credits: sql`credits + ${credits}`, updated_at: new Date() })
                .where(eq(users.id, userId))
            }
          })

          // Send confirmation email (best-effort)
          const user = await db.query.users.findFirst({
            where: eq(users.id, userId),
            columns: { email: true, name: true },
          })
          if (user?.email) {
            const amountUsd = (order.total_amount ?? 0) / 100
            await sendPaymentConfirmationEmail(user.email, user.name ?? 'there', amountUsd, credits)
              .catch(() => null)
          }
        }
      }
    }

    if (event.type === 'subscription.created' || event.type === 'subscription.active') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sub = (event as any).data
      const metadata = sub.metadata as Record<string, string> | undefined
      const userId = metadata?.userId
      if (!userId) return Response.json({ ok: true })

      const plan = getPlanFromProductId(sub.product_id ?? '') as PlanName
      if (plan === 'free') return Response.json({ ok: true })

      await db.transaction(async (tx) => {
        // Update user plan
        await tx.update(users).set({ plan, updated_at: new Date() }).where(eq(users.id, userId))

        // Upsert subscription record
        await tx
          .insert(subscriptions)
          .values({
            user_id: userId,
            provider: 'polar',
            provider_subscription_id: sub.id,
            plan,
            status: sub.status ?? 'active',
            current_period_start: sub.current_period_start ? new Date(sub.current_period_start) : null,
            current_period_end: sub.current_period_end ? new Date(sub.current_period_end) : null,
          })
          .onConflictDoNothing()

        // Grant monthly credits — idempotent via reference_id
        const refId = `${sub.id}:activate`
        const inserted = await tx
          .insert(credit_transactions)
          .values({
            user_id: userId,
            type: 'monthly_reset',
            amount: PLANS[plan].credits,
            description: `${plan} plan activation credits`,
            reference_id: refId,
          })
          .onConflictDoNothing()
          .returning()

        if (inserted.length > 0) {
          await tx
            .update(users)
            .set({ credits: sql`credits + ${PLANS[plan].credits}`, updated_at: new Date() })
            .where(eq(users.id, userId))
        }
      })
    }

    if (event.type === 'subscription.canceled' || event.type === 'subscription.revoked') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sub = (event as any).data
      await db
        .update(subscriptions)
        .set({ status: 'cancelled' })
        .where(eq(subscriptions.provider_subscription_id, sub.id))
    }
  } catch (err) {
    console.error('Polar webhook handler error:', err)
    // Return 200 to prevent Polar retrying on our own errors
  }

  return Response.json({ ok: true })
}
