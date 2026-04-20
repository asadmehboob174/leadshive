'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Key, Copy, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react'

export default function ApiKeyPage() {
  const [newKey, setNewKey] = useState<string | null>(null)
  const [lastFour, setLastFour] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function rotateKey() {
    setLoading(true)
    setError(null)
    setNewKey(null)

    try {
      const res = await fetch('/api/settings/rotate-api-key', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to generate key')
        return
      }
      setNewKey(data.key)
      setLastFour(data.lastFour)
    } catch {
      setError('Network error. Try again.')
    } finally {
      setLoading(false)
    }
  }

  async function copyKey() {
    if (!newKey) return
    await navigator.clipboard.writeText(newKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Extension API Key</h1>
        <p className="text-muted-foreground">
          Use this key to authenticate the LeadHive Chrome extension.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Key className="h-4 w-4" />
            Your API Key
          </CardTitle>
          <CardDescription>
            Generate a key and paste it into the LeadHive browser extension.
            The full key is shown only once — store it somewhere safe.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {lastFour && !newKey && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Current key:</span>
              <Badge variant="secondary" className="font-mono">
                lh_••••••••••••{lastFour}
              </Badge>
            </div>
          )}

          {newKey ? (
            <div className="space-y-3">
              <Alert className="border-green-500/30 bg-green-500/5">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <AlertDescription className="text-sm">
                  <strong>Copy this key now.</strong> You will not be able to see it again.
                </AlertDescription>
              </Alert>

              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg font-mono text-sm break-all">
                <span className="flex-1">{newKey}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={copyKey}
                  className="shrink-0"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                Ends in <span className="font-mono font-medium">…{lastFour}</span>
              </p>
            </div>
          ) : null}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            onClick={rotateKey}
            disabled={loading}
            variant={newKey ? 'outline' : 'default'}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {newKey ? 'Rotate Key Again' : 'Generate API Key'}
          </Button>

          {newKey && (
            <p className="text-xs text-muted-foreground">
              Rotating again will immediately invalidate your current key.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">How to use the key</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <ol className="list-decimal list-inside space-y-1">
            <li>Install the LeadHive extension from Chrome Web Store</li>
            <li>Click the LeadHive icon in your toolbar</li>
            <li>Paste your API key when prompted</li>
            <li>The extension will connect to your account automatically</li>
          </ol>
          <p className="pt-2">
            Each lead saved via the extension deducts credits from your account.
            Rate limit: 50 saves per hour.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
