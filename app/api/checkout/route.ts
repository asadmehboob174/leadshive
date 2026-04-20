import { auth } from '@/lib/auth'
import { createSubscriptionCheckout, createCreditPackCheckout } from '@/lib/payments/polar'
// import { createPayPalOrder } from '@/lib/payments/paypal' // PayPal disabled — Polar only for now
import { PLANS, CREDIT_PACKS, type PlanName } from '@/config/plans'
import { z } from 'zod'

const Schema = z.object({
  type: z.enum(['plan', 'pack']),
  id: z.string().min(1),
  provider: z.enum(['polar']).default('polar'), // 'paypal' disabled
})

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = Schema.safeParse(await request.json())
  if (!parsed.success) return Response.json({ error: parsed.error.flatten() }, { status: 400 })

  const { type, id } = parsed.data
  const userId = session.user.id
  const userEmail = session.user.email!

  if (type === 'plan') {
    if (!(id in PLANS)) return Response.json({ error: 'Invalid plan' }, { status: 400 })
    const plan = id as PlanName
    if (plan === 'free') return Response.json({ error: 'Cannot checkout free plan' }, { status: 400 })

    const url = await createSubscriptionCheckout({ plan, userId, userEmail })
    return Response.json({ url })
  }

  if (type === 'pack') {
    const pack = CREDIT_PACKS.find(p => p.id === id)
    if (!pack) return Response.json({ error: 'Invalid pack' }, { status: 400 })

    const url = await createCreditPackCheckout({ packId: id, userId, userEmail })
    return Response.json({ url })
  }

  return Response.json({ error: 'Invalid request' }, { status: 400 })
}
