import { db } from '@/lib/db'
import { daily_api_spend, api_usage_logs } from '@/lib/db/schema'
import { eq, sql } from 'drizzle-orm'

const DAILY_BUDGET_USD = {
  development: 20,   // raised from $5 — needed for realistic testing
  production: 100,
} as const

async function notifyAdmin(message: string) {
  // Log to console in dev; in prod this would send email via Resend
  console.warn('[CIRCUIT BREAKER]', message)
  // TODO Phase 5: send email to ADMIN_ALERT_EMAILS via Resend
}

export async function checkDailyBudget(): Promise<void> {
  const today = new Date().toISOString().slice(0, 10)
  const row = await db.query.daily_api_spend.findFirst({
    where: (t, { eq }) => eq(t.date, today),
  })

  const spent = Number(row?.total_cost_usd ?? 0)
  const env = process.env.NODE_ENV === 'production' ? 'production' : 'development'
  const limit = DAILY_BUDGET_USD[env]

  if (spent >= limit) {
    await notifyAdmin(`🚨 Daily budget $${limit} EXCEEDED. Spent: $${spent}`)
    throw new Error('DAILY_BUDGET_EXCEEDED')
  }

  if (spent >= limit * 0.8) {
    await notifyAdmin(`⚠️ 80% of daily budget used ($${spent} / $${limit})`)
  }
}

export async function logApiCost(opts: {
  apiName: string
  endpoint?: string
  creditsUsed?: number
  costUsd: number
  userId?: string
  cacheHit?: boolean
  responseTimeMs?: number
  success?: boolean
  errorCode?: string
}): Promise<void> {
  const today = new Date().toISOString().slice(0, 10)

  await Promise.all([
    db.insert(api_usage_logs).values({
      api_name: opts.apiName,
      endpoint: opts.endpoint,
      credits_used: opts.creditsUsed,
      cost_usd: String(opts.costUsd),
      user_id: opts.userId,
      cache_hit: opts.cacheHit ?? false,
      response_time_ms: opts.responseTimeMs,
      success: opts.success ?? true,
      error_code: opts.errorCode,
    }),
    // Upsert daily spend
    opts.costUsd > 0
      ? db
          .insert(daily_api_spend)
          .values({
            date: today,
            total_cost_usd: String(opts.costUsd),
            call_count: 1,
          })
          .onConflictDoUpdate({
            target: daily_api_spend.date,
            set: {
              total_cost_usd: sql`daily_api_spend.total_cost_usd + ${opts.costUsd}`,
              call_count: sql`daily_api_spend.call_count + 1`,
              updated_at: new Date(),
            },
          })
      : Promise.resolve(),
  ])
}
