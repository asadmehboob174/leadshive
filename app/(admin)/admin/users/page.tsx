import { db } from '@/lib/db'
import { users, credit_transactions, subscriptions } from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import AdminUserActions from './user-actions'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Users | Admin' }

// Revalidate every 60 seconds
export const revalidate = 60

export default async function AdminUsersPage() {
  const allUsers = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      plan: users.plan,
      credits: users.credits,
      credits_used: users.credits_used,
      role: users.role,
      created_at: users.created_at,
      deleted_at: users.deleted_at,
    })
    .from(users)
    .orderBy(desc(users.created_at))
    .limit(200)

  const planColors: Record<string, string> = {
    free: 'secondary', starter: 'outline', growth: 'default', pro: 'default', business: 'default',
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-muted-foreground text-sm">{allUsers.length} users (last 200)</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs">
                  <th className="text-left p-4">User</th>
                  <th className="text-left p-4">Plan</th>
                  <th className="text-right p-4">Credits</th>
                  <th className="text-right p-4">Used</th>
                  <th className="text-left p-4">Joined</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((u) => (
                  <tr key={u.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="font-medium">{u.name ?? '—'}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                      {u.role === 'admin' && (
                        <Badge variant="destructive" className="text-xs mt-0.5">admin</Badge>
                      )}
                    </td>
                    <td className="p-4">
                      <Badge variant={(planColors[u.plan ?? 'free'] as 'secondary' | 'outline' | 'default') ?? 'secondary'} className="capitalize">
                        {u.plan ?? 'free'}
                      </Badge>
                    </td>
                    <td className="p-4 text-right font-mono">{u.credits}</td>
                    <td className="p-4 text-right font-mono text-muted-foreground">{u.credits_used}</td>
                    <td className="p-4 text-muted-foreground">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="p-4">
                      {u.deleted_at ? (
                        <Badge variant="destructive" className="text-xs">Deleted</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">Active</Badge>
                      )}
                    </td>
                    <td className="p-4">
                      <AdminUserActions userId={u.id} userName={u.name ?? u.email} />
                    </td>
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
