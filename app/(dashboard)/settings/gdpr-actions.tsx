'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Download, Trash2, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'

export default function GdprActions() {
  const [showDelete, setShowDelete] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleExport() {
    // Trigger a browser download of the JSON export
    window.location.href = '/api/user/export-data'
  }

  function handleDelete() {
    if (confirmation !== 'DELETE') {
      toast.error('Type DELETE to confirm')
      return
    }
    startTransition(async () => {
      try {
        const res = await fetch('/api/user/delete-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ confirmation: 'DELETE' }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Failed')
        toast.success('Account deleted. Redirecting…')
        setTimeout(() => { window.location.href = '/login' }, 2000)
      } catch (err) {
        toast.error((err as Error).message)
      }
    })
  }

  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={handleExport} className="flex items-center gap-2">
        <Download className="h-3.5 w-3.5" />
        Download My Data (JSON)
      </Button>

      {!showDelete ? (
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2 text-destructive hover:text-destructive"
          onClick={() => setShowDelete(true)}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete My Account
        </Button>
      ) : (
        <div className="space-y-3 border border-destructive/30 rounded-md p-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This will permanently anonymise your account and remove all personal data. This cannot be undone.
            </AlertDescription>
          </Alert>
          <div className="space-y-1">
            <Label htmlFor="deleteConfirm" className="text-sm text-destructive font-medium">
              Type DELETE to confirm
            </Label>
            <Input
              id="deleteConfirm"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="DELETE"
              className="border-destructive/50 focus-visible:ring-destructive"
              disabled={isPending}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isPending || confirmation !== 'DELETE'}
            >
              {isPending ? 'Deleting…' : 'Yes, delete my account'}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setShowDelete(false); setConfirmation('') }}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
