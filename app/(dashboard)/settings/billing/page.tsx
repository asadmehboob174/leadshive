import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { subscriptions, credit_transactions } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { PLANS, type PlanName } from '@/config/plans'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { format } from 'date-fns'
import { CreditCard, Clock, ArrowUpCircle } from 'lucide-react'
import Link from 'next/link'

export default async function BillingPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const userId = session.user.id
  const currentPlan = (session.user.plan ?? 'free') as PlanName
  const planConfig = PLANS[currentPlan]

  const [sub, recentTx] = await Promise.all([
    db.query.subscriptions.findFirst({
      where: eq(subscriptions.user_id, userId),
      orderBy: desc(subscriptions.created_at),
    }),
    db.query.credit_transactions.findMany({
      where: eq(credit_transactions.user_id, userId),
      orderBy: desc(credit_transactions.created_at),
      limit: 20,
    }),
  ])

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1">Billing</h1>
        <p className="text-muted-foreground">Manage your subscription and view transaction history</p>
      </div>

      {/* Current plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="h-4 w-4" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold text-foreground">{planConfig.name}</p>
              <p className="text-sm text-muted-foreground">
                {planConfig.price === 0 ? 'Free forever' : `$${planConfig.price}/month`}
              </p>
            </div>
            <Badge
              variant={currentPlan === 'free' ? 'secondary' : 'default'}
              className="capitalize"
            >
              {currentPlan}
            </Badge>
          </div>

          {sub && (
            <>
              <Separator />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium capitalize text-foreground">{sub.status}</p>
                </div>
                {sub.current_period_end && (
                  <div>
                    <p className="text-muted-foreground">Next renewal</p>
                    <p className="font-medium text-foreground">
                      {format(sub.current_period_end, 'MMM d, yyyy')}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground">Monthly credits</p>
                  <p className="font-medium text-foreground">
                    {planConfig.credits.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Provider</p>
                  <p className="font-medium capitalize text-foreground">{sub.provider}</p>
                </div>
              </div>
            </>
          )}

          <Separator />
          <div className="flex gap-3">
            <Link
              href="/credits"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <ArrowUpCircle className="h-4 w-4" />
              Upgrade plan
            </Link>
            <span className="text-muted-foreground">·</span>
            <Link
              href="/credits"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Buy credits
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Credit history */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4" />
            Credit History
          </CardTitle>
          <CardDescription>Last 20 credit transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {recentTx.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No transactions yet</p>
          ) : (
            <div className="space-y-1">
              {recentTx.map((tx) => {
                const isPositive = tx.amount > 0
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between py-2.5 border-b border-border last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground capitalize">
                        {tx.type.replace(/_/g, ' ')}
                      </p>
                      {tx.description && (
                        <p className="text-xs text-muted-foreground">{tx.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${isPositive ? 'text-emerald-600' : 'text-destructive'}`}>
                        {isPositive ? '+' : ''}{tx.amount.toLocaleString()}
                      </p>
                      {tx.created_at && (
                        <p className="text-xs text-muted-foreground">
                          {format(tx.created_at, 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
