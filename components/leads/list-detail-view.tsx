'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Users, Calendar, Trash2, SearchX,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { ExportButton } from '@/components/leads/export-button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { ExternalLink, Mail } from 'lucide-react'

type ListedLead = {
  item_id: string
  status: string
  added_at: string | null
  company_name: string
  company_domain?: string
  company_website?: string
  company_linkedin?: string
  company_size?: string
  company_industry?: string
  company_country?: string
  company_city?: string
  company_description?: string
  person_name?: string
  person_title?: string
  person_linkedin?: string
  person_email?: string
  email_verified?: boolean
  email_status?: string
  email_confidence?: number
  source?: string
  source_url?: string
}

type Props = {
  list: {
    id: string
    name: string
    description: string | null
    total_leads: number
    created_at: string | null
  }
  leads: ListedLead[]
  canExportCSV: boolean
}

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
}

export function ListDetailView({ list, leads, canExportCSV }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [localLeads, setLocalLeads] = useState(leads)
  const router = useRouter()
  const queryClient = useQueryClient()

  function toggleAll(checked: boolean) {
    setSelected(checked ? new Set(localLeads.map((l) => l.item_id)) : new Set())
  }

  function toggleOne(itemId: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(itemId) ? next.delete(itemId) : next.add(itemId)
      return next
    })
  }

  const softDeleteMutation = useMutation({
    mutationFn: async (itemIds: string[]) => {
      const res = await fetch('/api/leads/save', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemIds, listId: list.id }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error ?? 'Failed to remove leads')
      }
    },
    onSuccess: (_, itemIds) => {
      // Optimistic: remove from local state (soft delete — RULE DB-5)
      setLocalLeads((prev) => prev.filter((l) => !itemIds.includes(l.item_id)))
      setSelected(new Set())
      toast.success(`${itemIds.length} lead(s) removed from list`)
      queryClient.invalidateQueries({ queryKey: ['lead-lists'] })
      router.refresh()
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const allChecked = localLeads.length > 0 && selected.size === localLeads.length
  const indeterminate = selected.size > 0 && !allChecked

  return (
    <motion.div
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/leads"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All lists
          </Link>
          <h1 className="text-2xl font-bold">{list.name}</h1>
          {list.description && (
            <p className="text-sm text-muted-foreground">{list.description}</p>
          )}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {localLeads.length} lead{localLeads.length !== 1 ? 's' : ''}
            </span>
            {list.created_at && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Created {new Date(list.created_at).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {selected.size > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => softDeleteMutation.mutate(Array.from(selected))}
              disabled={softDeleteMutation.isPending}
            >
              <Trash2 className="h-4 w-4 mr-1.5" />
              Remove {selected.size}
            </Button>
          )}
          <ExportButton listId={list.id} listName={list.name} canExport={canExportCSV} />
        </div>
      </div>

      {/* Empty state */}
      {localLeads.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <SearchX className="h-14 w-14 text-muted-foreground mb-4 opacity-40" />
          <h3 className="text-lg font-semibold">No leads in this list</h3>
          <p className="text-muted-foreground mb-6">
            Search for leads and save them to this list.
          </p>
          <Link href="/search">
            <Button>Search for leads</Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-md border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={allChecked}
                      data-state={indeterminate ? 'indeterminate' : allChecked ? 'checked' : 'unchecked'}
                      onCheckedChange={(v) => toggleAll(!!v)}
                      aria-label="Select all"
                    />
                  </TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Industry / Country</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {localLeads.map((lead, i) => (
                  <motion.tr
                    key={lead.item_id}
                    variants={rowVariants}
                    initial="hidden"
                    animate="show"
                    transition={{ delay: i * 0.03, duration: 0.2 }}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <TableCell>
                      <Checkbox
                        checked={selected.has(lead.item_id)}
                        onCheckedChange={() => toggleOne(lead.item_id)}
                        aria-label={`Select ${lead.company_name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="font-medium truncate max-w-[180px]">{lead.company_name}</p>
                        {lead.company_domain && (
                          <a
                            href={lead.company_website ?? `https://${lead.company_domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary flex items-center gap-0.5 hover:underline"
                          >
                            {lead.company_domain}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        {lead.company_industry && (
                          <Badge variant="outline" className="w-fit text-xs">{lead.company_industry}</Badge>
                        )}
                        {lead.company_country && (
                          <span className="text-xs text-muted-foreground">{lead.company_country}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {lead.person_name ? (
                        <div>
                          <p className="text-sm font-medium truncate max-w-[140px]">{lead.person_name}</p>
                          {lead.person_title && (
                            <p className="text-xs text-muted-foreground truncate max-w-[140px]">{lead.person_title}</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">No contact</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {lead.person_email ? (
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span className="text-sm truncate max-w-[180px]">{lead.person_email}</span>
                          {lead.email_confidence != null && (
                            <Badge
                              variant={lead.email_confidence >= 80 ? 'default' : lead.email_confidence >= 50 ? 'secondary' : 'outline'}
                              className="text-xs shrink-0"
                            >
                              {lead.email_confidence}%
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize">{lead.status}</Badge>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </motion.div>
  )
}
