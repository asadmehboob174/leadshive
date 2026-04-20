import { db } from '@/lib/db'
import { feature_flags } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import FeatureFlagToggle from './flag-toggle'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Feature Flags | Admin' }
export const revalidate = 30

export default async function AdminFeatureFlagsPage() {
  const flags = await db
    .select()
    .from(feature_flags)
    .orderBy(desc(feature_flags.updated_at))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Feature Flags</h1>
        <p className="text-muted-foreground text-sm">Toggle features without code deploys</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {flags.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No feature flags configured.</p>
          ) : (
            <div className="divide-y divide-border">
              {flags.map((flag) => (
                <div key={flag.key} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-sm font-medium">{flag.key}</p>
                    {flag.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{flag.description}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Rollout: {flag.rollout_percent ?? 0}%
                    </p>
                  </div>
                  <FeatureFlagToggle flagKey={flag.key} enabled={flag.enabled ?? false} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
