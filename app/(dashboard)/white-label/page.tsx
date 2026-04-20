import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { white_labels, white_label_clients, users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Globe, Users, Settings, Lock } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'White Label | LeadHive' }

export default async function WhiteLabelPage() {
  const session = await auth()
  if (!session?.user) return null

  const plan = session.user.plan ?? 'free'

  // Check plan eligibility
  if (!['business'].includes(plan)) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-muted-foreground" />
              White Label — Business Plan Only
            </CardTitle>
            <CardDescription>
              Resell LeadHive under your own brand. Requires the Business plan ($349/mo).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>✅ Custom domain (app.yourbrand.com)</p>
              <p>✅ Your logo, colors, and brand name</p>
              <p>✅ Unlimited client sub-accounts</p>
              <p>✅ Clients never see "LeadHive"</p>
            </div>
            <Button asChild>
              <Link href="/credits">Upgrade to Business →</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Fetch existing white label config
  const wl = await db.query.white_labels.findFirst({
    where: eq(white_labels.owner_user_id, session.user.id),
  })

  const clientCount = wl
    ? await db
        .select({ count: white_label_clients.id })
        .from(white_label_clients)
        .where(eq(white_label_clients.white_label_id, wl.id))
        .then((r) => r.length)
    : 0

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">White Label</h1>
          <p className="text-muted-foreground text-sm">Resell LeadHive under your brand</p>
        </div>
        <Badge variant="default" className="capitalize">Business Plan</Badge>
      </div>

      {wl ? (
        <>
          {/* Active config */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="h-4 w-4" />
                {wl.brand_name}
                <Badge variant={wl.is_active ? 'default' : 'secondary'} className="text-xs ml-auto">
                  {wl.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-muted-foreground">Custom Domain</p>
                  <p className="font-medium font-mono text-xs">{wl.custom_domain ?? 'Not configured'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Support Email</p>
                  <p className="font-medium">{wl.custom_support_email ?? '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Primary Color</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-5 h-5 rounded border border-border"
                      style={{ backgroundColor: wl.primary_color ?? '#7C3AED' }}
                    />
                    <code className="text-xs">{wl.primary_color ?? '#7C3AED'}</code>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">LeadHive Branding</p>
                  <p className="font-medium">{wl.hide_leadhive_branding ? 'Hidden' : 'Visible'}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button asChild size="sm" variant="outline">
                  <Link href="/white-label/setup">
                    <Settings className="h-3 w-3 mr-1" />
                    Edit Config
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/white-label/clients">
                    <Users className="h-3 w-3 mr-1" />
                    Clients ({clientCount})
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Get Started</CardTitle>
            <CardDescription>Set up your white-label brand in minutes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/white-label/setup">
                <Globe className="h-4 w-4 mr-2" />
                Configure White Label →
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
