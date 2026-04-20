'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, List, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import type { Lead } from '@/types/lead'

type LeadList = {
  id: string
  name: string
  total_leads: number
  updated_at: string
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  leads: Lead[]
}

export function SaveToListModal({ open, onOpenChange, leads }: Props) {
  const [newListName, setNewListName] = useState('')
  const [selectedListId, setSelectedListId] = useState<string | null>(null)
  const [mode, setMode] = useState<'existing' | 'new'>('existing')
  const queryClient = useQueryClient()

  const { data: listsData, isLoading: listsLoading } = useQuery<{ lists: LeadList[] }>({
    queryKey: ['lead-lists'],
    queryFn: () => fetch('/api/leads/save').then((r) => r.json()),
    enabled: open,
  })

  const saveMutation = useMutation({
    mutationFn: async (payload: { leads: Lead[]; listId?: string; listName?: string }) => {
      const res = await fetch('/api/leads/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save')
      return data
    },
    onSuccess: (data) => {
      toast.success(`${data.savedCount} lead(s) saved to list`)
      queryClient.invalidateQueries({ queryKey: ['lead-lists'] })
      onOpenChange(false)
      setNewListName('')
      setSelectedListId(null)
      setMode('existing')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })

  function handleSave() {
    if (mode === 'new') {
      if (!newListName.trim()) {
        toast.error('Enter a list name')
        return
      }
      saveMutation.mutate({ leads, listName: newListName.trim() })
    } else {
      if (!selectedListId) {
        toast.error('Select a list')
        return
      }
      saveMutation.mutate({ leads, listId: selectedListId })
    }
  }

  const lists = listsData?.lists ?? []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Save {leads.length} lead{leads.length !== 1 ? 's' : ''} to a list</DialogTitle>
          <DialogDescription>
            Choose an existing list or create a new one.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Mode toggle */}
          <div className="flex gap-2">
            <Button
              variant={mode === 'existing' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('existing')}
              disabled={saveMutation.isPending}
            >
              <List className="h-4 w-4 mr-1.5" />
              Existing list
            </Button>
            <Button
              variant={mode === 'new' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('new')}
              disabled={saveMutation.isPending}
            >
              <Plus className="h-4 w-4 mr-1.5" />
              New list
            </Button>
          </div>

          <Separator />

          {mode === 'new' ? (
            <div className="space-y-2">
              <Label htmlFor="list-name">List name</Label>
              <Input
                id="list-name"
                placeholder="e.g. UK Cleaning Companies Q2"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                disabled={saveMutation.isPending}
              />
            </div>
          ) : (
            <div className="space-y-2">
              {listsLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 rounded-md bg-muted animate-pulse" />
                  ))}
                </div>
              ) : lists.length === 0 ? (
                <div className="text-center py-6 text-sm text-muted-foreground">
                  <List className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  <p>No lists yet. Create your first one.</p>
                  <Button
                    variant="link"
                    size="sm"
                    className="mt-1 h-auto p-0"
                    onClick={() => setMode('new')}
                  >
                    Create new list
                  </Button>
                </div>
              ) : (
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {lists.map((list) => (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => setSelectedListId(list.id)}
                      className={[
                        'w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between',
                        selectedListId === list.id
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted',
                      ].join(' ')}
                    >
                      <span className="font-medium truncate">{list.name}</span>
                      <Badge
                        variant={selectedListId === list.id ? 'secondary' : 'outline'}
                        className="ml-2 shrink-0 text-xs"
                      >
                        {list.total_leads} leads
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saveMutation.isPending}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving…
              </>
            ) : (
              `Save ${leads.length} lead${leads.length !== 1 ? 's' : ''}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
