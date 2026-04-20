import { db } from '@/lib/db'
import { daily_api_spend, api_usage_logs } from '@/lib/db/schema'
import { desc, gte, sql } from 'drizzle-orm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import SpendChart from './spend-chart'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'API Spend | Admin' }
export const revalidate = 60

export default async function AdminSpendPage() {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const [dailyRows, apiBreakdown] = await Promise.all([
    db
      .select()
      .from(daily_api_spend)
      .orderBy(desc(daily_api_spend.date))
      .limit(30),
    db
      .select({
        api_name: api_usage_logs.api_name,
        total_cost: sql<number>`ROUND(SUM(CAST(${api_usage_logs.cost_usd} AS NUMERIC)), 4)`,
        call_count: sql<number>`COUNT(*)`,
        cache_hits: sql<number>`SUM(CASE WHEN ${api_usage_logs.cache_hit} THEN 1 ELSE 0 END)`,
      })
      .from(api_usage_logs)
      .where(gte(api_usage_logs.created_at, thirtyDaysAgo))
      .groupBy(api_usage_logs.api_name)
      .orderBy(sql`SUM(CAST(${api_usage_logs.cost_usd} AS NUMERIC)) DESC`),
  ])

  const totalSpend = dailyRows.reduce((sum, r) => sum + Number(r.total_cost_usd ?? 0), 0)
  const todayRow = dailyRows[0]
  const todaySpend = Number(todayRow?.total_cost_usd ?? 0)
  const PROD_BUDGET = 100

  const chartData = [...dailyRows]
    .reverse()
    .map((r) => ({
      date: r.date,
      spend: Number(r.total_cost_usd ?? 0),
      calls: r.call_count ?? 0,
    }))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">API Spend</h1>
        <p className="text-muted-foreground text-sm">Last 30 days</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today's Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">${todaySpend.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">Budget: ${PROD_BUDGET}/day</p>
            {todaySpend >= PROD_BUDGET * 0.8 && (
              <Badge variant="destructive" className="mt-2 text-xs">
                {todaySpend >= PROD_BUDGET ? '🚨 EXCEEDED' : '⚠️ 80% Used'}
              </Badge>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">30-Day Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">${totalSpend.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Daily Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              ${(totalSpend / Math.max(dailyRows.length, 1)).toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daily Spend (30 days)</CardTitle>
        </CardHeader>
        <CardContent>
          <SpendChart data={chartData} budgetLimit={PROD_BUDGET} />
        </CardContent>
      </Card>

      {/* API breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Spend by API (30 days)</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-xs">
                <th className="text-left pb-2">API</th>
                <th className="text-right pb-2">Total Cost</th>
                <th className="text-right pb-2">Calls</th>
                <th className="text-right pb-2">Cache Hits</th>
                <th className="text-right pb-2">Hit Rate</th>
              </tr>
            </thead>
            <tbody>
              {apiBreakdown.map((row) => {
                const hitRate = row.call_count > 0
                  ? Math.round((Number(row.cache_hits) / Number(row.call_count)) * 100)
                  : 0
                return (
                  <tr key={row.api_name} className="border-b border-border">
                    <td className="py-2 font-medium capitalize">{row.api_name}</td>
                    <td className="py-2 text-right font-mono">${Number(row.total_cost).toFixed(4)}</td>
                    <td className="py-2 text-right font-mono">{row.call_count}</td>
                    <td className="py-2 text-right font-mono">{row.cache_hits}</td>
                    <td className="py-2 text-right">
                      <Badge variant={hitRate > 50 ? 'default' : 'secondary'} className="text-xs">
                        {hitRate}%
                      </Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
