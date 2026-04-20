'use client'

import { useState } from 'react'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table'
import { motion } from 'framer-motion'
import { ExternalLink, Mail, ArrowUpDown, ArrowUp, ArrowDown, SearchX } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Lead } from '@/types/lead'

const col = createColumnHelper<Lead>()

type Props = {
  leads: Lead[]
  onFindEmail: (lead: Lead, index: number) => void
  findingEmailIndex: number | null
  selected?: Set<number>
  onSelectionChange?: (selected: Set<number>) => void
}

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
}

export function LeadsTable({
  leads,
  onFindEmail,
  findingEmailIndex,
  selected,
  onSelectionChange,
}: Props) {
  const [sorting, setSorting] = useState<SortingState>([])

  const selectable = selected !== undefined && onSelectionChange !== undefined
  const allChecked = selectable && leads.length > 0 && selected.size === leads.length
  const indeterminate = selectable && selected.size > 0 && !allChecked

  function toggleAll(checked: boolean) {
    if (!onSelectionChange) return
    onSelectionChange(checked ? new Set(leads.map((_, i) => i)) : new Set())
  }

  function toggleOne(index: number) {
    if (!onSelectionChange || !selected) return
    const next = new Set(selected)
    next.has(index) ? next.delete(index) : next.add(index)
    onSelectionChange(next)
  }

  const columns = [
    ...(selectable
      ? [
          col.display({
            id: 'select',
            header: () => (
              <Checkbox
                checked={allChecked}
                data-state={indeterminate ? 'indeterminate' : allChecked ? 'checked' : 'unchecked'}
                onCheckedChange={(v) => toggleAll(!!v)}
                aria-label="Select all"
              />
            ),
            cell: ({ row }) => (
              <Checkbox
                checked={selected!.has(row.index)}
                onCheckedChange={() => toggleOne(row.index)}
                aria-label={`Select ${row.original.company_name}`}
              />
            ),
          }),
        ]
      : []),

    col.accessor('company_name', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8 gap-1"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Company
          {column.getIsSorted() === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5" />
          ) : column.getIsSorted() === 'desc' ? (
            <ArrowDown className="h-3.5 w-3.5" />
          ) : (
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </Button>
      ),
      cell: ({ row }) => {
        const lead = row.original
        const initials = lead.company_name?.substring(0, 2).toUpperCase() || '?'
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 rounded-md border shadow-sm shrink-0">
              <AvatarImage src={lead.company_domain ? `https://logo.clearbit.com/${lead.company_domain}` : undefined} alt={lead.company_name} />
              <AvatarFallback className="rounded-md bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-semibold text-xs">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-medium truncate max-w-[200px]" title={lead.company_name}>{lead.company_name}</p>
              {lead.company_domain && (
                <a
                  href={lead.company_website ?? `https://${lead.company_domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground flex items-center gap-1 hover:text-primary transition-colors mt-0.5"
                >
                  {lead.company_domain}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        )
      },
    }),

    col.accessor('company_industry', {
      header: 'Industry / Country',
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          {row.original.company_industry && (
            <Badge variant="outline" className="w-fit text-xs">
              {row.original.company_industry}
            </Badge>
          )}
          {row.original.company_country && (
            <span className="text-xs text-muted-foreground">{row.original.company_country}</span>
          )}
        </div>
      ),
    }),

    col.accessor('person_name', {
      header: 'Contact',
      cell: ({ row }) => {
        const lead = row.original
        if (!lead.person_name && !lead.person_title) {
          return <span className="text-xs text-muted-foreground italic">No contact</span>
        }
        return (
          <div>
            <p className="text-sm font-medium truncate max-w-[160px]">{lead.person_name || '—'}</p>
            {lead.person_title && (
              <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                {lead.person_title}
              </p>
            )}
          </div>
        )
      },
    }),

    col.accessor('person_email', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8 gap-1"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Email
          {column.getIsSorted() === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5" />
          ) : column.getIsSorted() === 'desc' ? (
            <ArrowDown className="h-3.5 w-3.5" />
          ) : (
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </Button>
      ),
      cell: ({ row, table }) => {
        const lead = row.original
        const index = table.getRowModel().rows.findIndex((r) => r.id === row.id)

        if (lead.person_email) {
          const BAD_STATUSES = new Set(['invalid', 'do_not_mail', 'spamtrap', 'abuse'])
          const isInvalid = lead.email_status != null && BAD_STATUSES.has(lead.email_status)
          const isCatchAll = lead.email_status === 'catch-all'
          const isUnknown = lead.email_status === 'unknown'

          return (
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <Mail className={`h-3.5 w-3.5 shrink-0 ${isInvalid ? 'text-destructive' : 'text-muted-foreground'}`} />
                <span className={`text-sm truncate max-w-[200px] ${isInvalid ? 'line-through text-muted-foreground' : ''}`}>
                  {lead.person_email}
                </span>
                {isInvalid ? (
                  <Badge variant="destructive" className="text-xs shrink-0">Invalid</Badge>
                ) : isCatchAll ? (
                  <Badge variant="outline" className="text-xs shrink-0 text-yellow-600 border-yellow-400">Catch-all</Badge>
                ) : isUnknown ? (
                  <Badge variant="outline" className="text-xs shrink-0 text-muted-foreground">Unverified</Badge>
                ) : lead.email_confidence != null ? (
                  <Badge
                    variant={lead.email_confidence >= 80 ? 'default' : lead.email_confidence >= 50 ? 'secondary' : 'outline'}
                    className="text-xs shrink-0"
                  >
                    {lead.email_confidence}%
                  </Badge>
                ) : null}
              </div>
              {lead.email_title_matched === false && !isInvalid && (
                <span className="text-xs text-muted-foreground">Best available contact</span>
              )}
            </div>
          )
        }

        if (lead.hunter_searched) {
          // Hunter.io has no email data for this domain — offer Firecrawl scrape fallback
          return (
            <div className="flex items-center gap-1.5">
              <Badge variant="outline" className="text-xs text-muted-foreground gap-1 font-normal shrink-0">
                <SearchX className="h-3 w-3" />
                No email found
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
                onClick={() => onFindEmail(lead, index)}
                disabled={findingEmailIndex === index}
                title="Try scraping this company's website for contact emails"
              >
                <Mail className="h-3 w-3 mr-1" />
                {findingEmailIndex === index ? 'Finding…' : 'Scrape'}
              </Button>
            </div>
          )
        }

        return (
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-8 bg-primary/5 hover:bg-primary/10 border-primary/20 text-primary transition-all shadow-sm font-medium"
            onClick={() => onFindEmail(lead, index)}
            disabled={findingEmailIndex === index}
          >
            <Mail className="h-3.5 w-3.5 mr-1.5" />
            {findingEmailIndex === index ? 'Enriching…' : 'Deep Enrich'}
          </Button>
        )
      },
    }),
  ]

  const table = useReactTable({
    data: leads,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className="rounded-md border overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row, i) => (
              <motion.tr
                key={row.id}
                variants={rowVariants}
                initial="hidden"
                animate="show"
                transition={{ delay: i * 0.04, duration: 0.2 }}
                className="border-b transition-colors hover:bg-muted/30 data-[state=selected]:bg-primary/5"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
