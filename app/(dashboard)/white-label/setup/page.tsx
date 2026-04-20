'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Globe, Save } from 'lucide-react'
import { toast } from 'sonner'

export default function WhiteLabelSetupPage() {
  const [brandName, setBrandName] = useState('')
  const [customDomain, setCustomDomain] = useState('')
  const [supportEmail, setSupportEmail] = useState('')
  const [primaryColor, setPrimaryColor] = useState('#7C3AED')
  const [footerText, setFooterText] = useState('')
  const [hideBranding, setHideBranding] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!brandName.trim()) {
      toast.error('Brand name is required')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/white-label/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName,
          customDomain: customDomain || undefined,
          customSupportEmail: supportEmail || undefined,
          primaryColor,
          customFooterText: footerText || undefined,
          hideLeadhiveBranding: hideBranding,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed')
      toast.success('White label config saved!')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">White Label Setup</h1>
        <p className="text-muted-foreground text-sm">Configure your brand. Clients will see this, not "LeadHive".</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Brand Identity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="brandName">Brand Name *</Label>
            <Input
              id="brandName"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Acme Lead Finder"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="customDomain">Custom Domain</Label>
            <Input
              id="customDomain"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="app.yourbrand.com"
            />
            <p className="text-xs text-muted-foreground">
              Add a CNAME record pointing to <code className="font-mono">cname.vercel-dns.com</code>
            </p>
          </div>

          <div className="space-y-1">
            <Label htmlFor="supportEmail">Support Email</Label>
            <Input
              id="supportEmail"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              placeholder="support@yourbrand.com"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="primaryColor">Primary Color</Label>
            <div className="flex items-center gap-3">
              <input
                id="primaryColor"
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-10 h-10 rounded border border-border cursor-pointer"
              />
              <Input
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="font-mono w-32"
                maxLength={7}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="footerText">Footer Text</Label>
            <Input
              id="footerText"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              placeholder="© 2025 Acme Corp. All rights reserved."
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Hide LeadHive Branding</p>
              <p className="text-xs text-muted-foreground">Remove all "LeadHive" references from the UI</p>
            </div>
            <Switch checked={hideBranding} onCheckedChange={setHideBranding} />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving}>
        <Save className="h-4 w-4 mr-2" />
        {saving ? 'Saving…' : 'Save Configuration'}
      </Button>
    </div>
  )
}
