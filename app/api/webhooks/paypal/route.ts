import { db } from '@/lib/db'
import { users, credit_transactions } from '@/lib/db/schema'
import { eq, sql } from 'drizzle-orm'
import { verifyPayPalWebhook } from '@/lib/payments/paypal'
import { sendPaymentConfirmationEmail } from '@/lib/email/resend'

// RULE SEC-4: verify PayPal webhook signature
// RULE PAY-2: idempotent via reference_id

export async function POST(request: Request) {
  const body = await request.text()

  const webhookId = process.env.PAYPAL_WEBHOOK_ID!
  const isValid = await verifyPayPalWebhook({ body, headers: request.headers, webhookId })
  if (!isValid) {
    return new Response('Unauthorized', { status: 401 })
  }

  let event: { event_type: string; resource: Record<string, unknown> }
  try {
    event = JSON.parse(body) as typeof event
  } catch {
    return new Response('Bad Request', { status: 400 })
  }

  try {
    if (event.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
      const capture = event.resource
      const customId = capture.custom_id as string | undefined
      const captureId = capture.id as string

      if (!customId) return Response.json({ ok: true })

      let parsed: { userId?: string; credits?: number } = {}
      try { parsed = JSON.parse(customId) } catch { return Response.json({ ok: true }) }

      const { userId, credits } = parsed
      if (!userId || !credits || isNaN(credits)) return Response.json({ ok: true })

      await db.transaction(async (tx) => {
        const inserted = await tx
          .insert(credit_transactions)
          .values({
            user_id: userId,
            type: 'purchase',
            amount: credits,
            description: 'Credit pack purchase (PayPal)',
            reference_id: captureId,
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

      // Best-effort confirmation email
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: { email: true, name: true },
      })
      if (user?.email) {
        const amount = capture.amount as { value?: string } | undefined
        const amountUsd = parseFloat(amount?.value ?? '0')
        await sendPaymentConfirmationEmail(user.email, user.name ?? 'there', amountUsd, credits)
          .catch(() => null)
      }
    }
  } catch (err) {
    console.error('PayPal webhook error:', err)
  }

  return Response.json({ ok: true })
}
