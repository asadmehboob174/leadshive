import { Polar } from '@polar-sh/sdk'
import { PLANS, CREDIT_PACKS, type PlanName } from '@/config/plans'

const polar = new Polar({ accessToken: process.env.POLAR_ACCESS_TOKEN! })

// Map plan name → Polar product ID from env
function getPlanProductId(plan: PlanName): string {
  const map: Record<string, string | undefined> = {
    starter: process.env.NEXT_PUBLIC_POLAR_STARTER_PRODUCT_ID,
    growth:  process.env.NEXT_PUBLIC_POLAR_GROWTH_PRODUCT_ID,
    pro:     process.env.NEXT_PUBLIC_POLAR_PRO_PRODUCT_ID,
    business:process.env.NEXT_PUBLIC_POLAR_BUSINESS_PRODUCT_ID,
  }
  const id = map[plan]
  if (!id) throw new Error(`No Polar product ID configured for plan: ${plan}`)
  return id
}

// Map Polar product ID → plan name (for webhook handler)
export function getPlanFromProductId(productId: string): PlanName {
  const map: Record<string, PlanName> = {
    [process.env.NEXT_PUBLIC_POLAR_STARTER_PRODUCT_ID ?? '']: 'starter',
    [process.env.NEXT_PUBLIC_POLAR_GROWTH_PRODUCT_ID ?? '']:  'growth',
    [process.env.NEXT_PUBLIC_POLAR_PRO_PRODUCT_ID ?? '']:     'pro',
    [process.env.NEXT_PUBLIC_POLAR_BUSINESS_PRODUCT_ID ?? '']:'business',
  }
  return map[productId] ?? 'free'
}

export async function createSubscriptionCheckout(p: {
  plan: PlanName
  userId: string
  userEmail: string
}): Promise<string> {
  const productId = getPlanProductId(p.plan)
  const checkout = await polar.checkouts.create({
    products: [productId],
    customerEmail: p.userEmail,
    successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
    metadata: { userId: p.userId, plan: p.plan },
  })
  return checkout.url ?? `${process.env.NEXT_PUBLIC_APP_URL}/credits`
}

export async function createCreditPackCheckout(p: {
  packId: string
  userId: string
  userEmail: string
}): Promise<string> {
  const pack = CREDIT_PACKS.find(pk => pk.id === p.packId)
  if (!pack) throw new Error(`Unknown credit pack: ${p.packId}`)

  const productId = process.env[`NEXT_PUBLIC_POLAR_PACK_${p.packId.toUpperCase()}_PRODUCT_ID`]
  if (!productId) throw new Error(`No Polar product ID for pack: ${p.packId}`)

  const checkout = await polar.checkouts.create({
    products: [productId],
    customerEmail: p.userEmail,
    successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/credits?payment=success`,
    metadata: { userId: p.userId, credits: String(pack.credits), packId: p.packId },
  })
  return checkout.url ?? `${process.env.NEXT_PUBLIC_APP_URL}/credits`
}
