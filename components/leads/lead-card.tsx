'use client'

import { ExternalLink, Mail, User, Building2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DraftEmailButton } from '@/components/leads/draft-email-button'
import type { Lead } from '@/types/lead'

type Props = {
  lead: Lead
  onFindEmail?: () => void
  findingEmail?: boolean
}

export function LeadCard({ lead, onFindEmail, findingEmail }: Props) {
  const confidenceColor =
    (lead.email_confidence ?? 0) >= 80
      ? 'default'
      : (lead.email_confidence ?? 0) >= 50
        ? 'secondary'
        : 'outline'

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4 space-y-3">
        {/* Company */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="font-semibold truncate">{lead.company_name}</p>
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
          </div>
          <div className="flex gap-1 shrink-0">
            {lead.company_industry && (
              <Badge variant="outline" className="text-xs">
                {lead.company_industry}
              </Badge>
            )}
            {lead.company_country && (
              <Badge variant="secondary" className="text-xs">
                {lead.company_country}
              </Badge>
            )}
          </div>
        </div>

        {lead.company_description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{lead.company_description}</p>
        )}

        {/* Contact */}
        {lead.person_email ? (
          <div className="flex items-center gap-2 pt-1 border-t">
            <User className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{lead.person_name || 'Unknown'}</p>
              {lead.person_title && (
                <p className="text-xs text-muted-foreground truncate">{lead.person_title}</p>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Mail className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{lead.person_email}</span>
              {lead.email_confidence != null && (
                <Badge variant={confidenceColor} className="text-xs">
                  {lead.email_confidence}%
                </Badge>
              )}
            </div>
          </div>
        ) : onFindEmail ? (
          <div className="pt-1 border-t">
            <Button
              size="sm"
              variant="outline"
              className="w-full text-xs"
              onClick={onFindEmail}
              disabled={findingEmail}
            >
              <Mail className="h-3.5 w-3.5 mr-1" />
              {findingEmail ? 'Finding...' : 'Find Email (2 credits)'}
            </Button>
          </div>
        ) : null}

        {/* AI draft — shown whenever we have enough context */}
        <div className="flex justify-end border-t pt-2">
          <DraftEmailButton lead={lead} />
        </div>
      </CardContent>
    </Card>
  )
}
