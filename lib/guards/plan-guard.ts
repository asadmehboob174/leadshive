import { db } from '@/lib/db'
import { PLANS, calculateSearchCost } from '@/config/plans'
import type { SearchParams } from '@/lib/schemas/search'

type DenyReason = {
  allowed: false
  message: string
  code: 'OUT_OF_CREDITS' | 'PLAN_LIMIT' | 'UPGRADE_REQUIRED' | 'BUDGET_EXCEEDED'
}
type AllowResult = { allowed: true; required: number }

function deny(message: string, code: DenyReason['code']): DenyReason {
  return { allowed: false, message, code }
}

export async function checkSearchAllowed(
  userId: string,
  params: SearchParams,
): Promise<AllowResult | DenyReason> {
  const user = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.id, userId),
    columns: { credits: true, plan: true },
  })

  if (!user) return deny('User not found', 'UPGRADE_REQUIRED')

  const planKey = (user.plan ?? 'free') as keyof typeof PLANS
  const plan = PLANS[planKey] ?? PLANS.free
  const required = calculateSearchCost({
    leadsCount: params.limit,
    includeEmail: params.includeEmail,
    verifyEmail: params.verifyEmail,
    includeLinkedIn: params.includeLinkedIn,
  })

  if (user.credits < required)
    return deny(`Need ${required} credits, have ${user.credits}`, 'OUT_OF_CREDITS')

  if (params.limit > plan.maxLeadsPerSearch)
    return deny(`Max ${plan.maxLeadsPerSearch} leads/search on ${plan.name}`, 'PLAN_LIMIT')

  if (params.verifyEmail && !plan.canVerifyEmails)
    return deny('Email verification requires Starter plan or higher', 'UPGRADE_REQUIRED')

  if (params.includeLinkedIn && !plan.canUseLinkedIn)
    return deny('LinkedIn data requires Growth plan or higher', 'UPGRADE_REQUIRED')

  for (const source of params.sources) {
    if (!plan.sources.includes(source))
      return deny(`Source '${source}' not available on ${plan.name} plan`, 'UPGRADE_REQUIRED')
  }

  return { allowed: true, required }
}

export async function checkExportAllowed(
  userId: string,
  format: 'csv' | 'excel' | 'json',
): Promise<AllowResult | DenyReason> {
  const user = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.id, userId),
    columns: { plan: true },
  })

  const planKey = (user?.plan ?? 'free') as keyof typeof PLANS
  const plan = PLANS[planKey] ?? PLANS.free

  if (format === 'csv' && !plan.canExportCSV)
    return deny('CSV export requires Starter plan or higher', 'UPGRADE_REQUIRED')

  if (format === 'excel' && !plan.canExportExcel)
    return deny('Excel export requires Growth plan or higher', 'UPGRADE_REQUIRED')

  if (format === 'json' && !plan.canAccessAPI)
    return deny('JSON export requires Pro plan or higher', 'UPGRADE_REQUIRED')

  return { allowed: true, required: 0 }
}
