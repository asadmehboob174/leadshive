import { db } from '@/lib/db'
import { audit_logs, users } from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Audit Logs | Admin' }
export const revalidate = 30

const ACTION_COLORS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  login:           'secondary',
  search:          'default',
  save:            'default',
  export:          'outline',
  credit_grant:    'destructive',
  plan_change:     'default',
  extension_save:  'secondary',
}

export default async function AdminAuditPage() {
  const logs = await db
    .select({
      id: audit_logs.id,
      user_id: audit_logs.user_id,
      action: audit_logs.action,
      metadata: audit_logs.metadata,
      ip_address: audit_logs.ip_address,
      created_at: audit_logs.created_at,
    })
    .from(audit_logs)
    .orderBy(desc(audit_logs.created_at))
    .limit(300)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-muted-foreground text-sm">Last 300 events</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs">
                  <th className="text-left p-4">Time</th>
                  <th className="text-left p-4">User ID</th>
                  <th className="text-left p-4">Action</th>
                  <th className="text-left p-4">Details</th>
                  <th className="text-left p-4">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-muted-foreground text-xs whitespace-nowrap">
                      {log.created_at ? new Date(log.created_at).toISOString().replace('T', ' ').slice(0, 19) : '—'}
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">{log.user_id?.slice(0, 12) ?? '—'}…</td>
                    <td className="p-4">
                      <Badge variant={ACTION_COLORS[log.action] ?? 'secondary'} className="text-xs capitalize">
                        {log.action}
                      </Badge>
                    </td>
                    <td className="p-4 text-xs text-muted-foreground max-w-xs truncate">
                      {log.metadata ? JSON.stringify(log.metadata).slice(0, 120) : '—'}
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">{log.ip_address ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
