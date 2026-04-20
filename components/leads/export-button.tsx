'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  listId: string
  listName: string
  canExport: boolean
}

export function ExportButton({ listId, listName, canExport }: Props) {
  const [loading, setLoading] = useState(false)

  async function handleExport() {
    if (!canExport) {
      toast.error('Excel export requires Starter plan or higher.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/leads/export?listId=${encodeURIComponent(listId)}`)
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error ?? 'Export failed')
        return
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${listName.replace(/[^a-z0-9]/gi, '_')}_leads.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('Excel file downloaded')
    } catch {
      toast.error('Export failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={loading || !canExport}
      title={!canExport ? 'Upgrade to Starter or higher to export' : undefined}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <Download className="h-4 w-4 mr-2" />
      )}
      Export Excel
    </Button>
  )
}
