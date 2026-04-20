'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Sparkles, Copy, Check, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import type { Lead } from '@/types/lead'

interface Props {
  lead: Lead
}

interface Draft {
  subject: string
  body: string
}

export function DraftEmailButton({ lead }: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [copied, setCopied] = useState<'subject' | 'body' | 'all' | null>(null)
  const [isPending, startTransition] = useTransition()

  function generate() {
    startTransition(async () => {
      try {
        const res = await fetch('/api/leads/draft-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            company_name: lead.company_name,
            company_industry: lead.company_industry,
            company_country: lead.company_country,
            company_description: lead.company_description,
            person_name: lead.person_name,
            person_title: lead.person_title,
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Failed')
        setDraft(data)
      } catch (err) {
        toast.error((err as Error).message)
      }
    })
  }

  function handleOpen() {
    setOpen(true)
    if (!draft) generate()
  }

  async function copy(text: string, field: 'subject' | 'body' | 'all') {
    await navigator.clipboard.writeText(text)
    setCopied(field)
    setTimeout(() => setCopied(null), 2000)
  }

  const fullEmail = draft ? `Subject: ${draft.subject}\n\n${draft.body}` : ''

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        className="text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
        onClick={handleOpen}
      >
        <Sparkles className="h-3 w-3 mr-1" />
        Draft Email
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Cold Email Draft
            </DialogTitle>
            <DialogDescription>
              For {lead.person_name ? `${lead.person_name} at ` : ''}{lead.company_name}
              {lead.company_country ? `, ${lead.company_country}` : ''}
            </DialogDescription>
          </DialogHeader>

          {isPending ? (
            <div className="space-y-3 py-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <p className="text-xs text-muted-foreground text-center pt-2">Drafting with Grok AI…</p>
            </div>
          ) : draft ? (
            <div className="space-y-4">
              {/* Subject */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Subject</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-xs"
                    onClick={() => copy(draft.subject, 'subject')}
                  >
                    {copied === 'subject' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
                <p className="text-sm font-medium bg-muted rounded-md px-3 py-2">{draft.subject}</p>
              </div>

              {/* Body */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Body</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-xs"
                    onClick={() => copy(draft.body, 'body')}
                  >
                    {copied === 'body' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
                <p className="text-sm bg-muted rounded-md px-3 py-2 whitespace-pre-wrap leading-relaxed">
                  {draft.body}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => copy(fullEmail, 'all')} className="text-xs">
                    {copied === 'all' ? (
                      <><Check className="h-3 w-3 mr-1" />Copied!</>
                    ) : (
                      <><Copy className="h-3 w-3 mr-1" />Copy All</>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs"
                    onClick={() => { setDraft(null); generate() }}
                    disabled={isPending}
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Regenerate
                  </Button>
                </div>
                <Badge variant="secondary" className="text-xs">Free</Badge>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}
