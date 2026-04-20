'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Gift } from 'lucide-react'

export default function AdminUserActions({ userId, userName }: { userId: string; userName: string }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  async function grantCredits() {
    const parsed = parseInt(amount, 10)
    if (!parsed || parsed < 1 || parsed > 10_000) {
      setResult('Amount must be 1–10,000')
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/admin/credit-grant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, amount: parsed, reason }),
      })
      const data = await res.json()
      if (!res.ok) {
        setResult(data.error ?? 'Failed')
      } else {
        setResult(`✅ Granted ${parsed} credits to ${userName}`)
        setAmount('')
        setReason('')
      }
    } catch {
      setResult('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-7 text-xs">
          <Gift className="h-3 w-3 mr-1" />
          Grant
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Grant Credits</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">Granting credits to: <strong>{userName}</strong></p>
          <div className="space-y-1">
            <Label htmlFor="amount">Amount (max 10,000)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="100"
              min={1}
              max={10000}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="reason">Reason</Label>
            <Input
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Compensation for issue #123"
            />
          </div>
          {result && (
            <p className={`text-sm ${result.startsWith('✅') ? 'text-green-600' : 'text-destructive'}`}>
              {result}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={grantCredits} disabled={loading}>
            {loading ? 'Granting…' : 'Grant Credits'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
