'use client'

import { calculateSearchCost } from '@/config/plans'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

type Props = {
  leadsCount: number
  researchMode?: boolean
  currentCredits: number
}

export function CreditsEstimator({
  leadsCount,
  researchMode = false,
  currentCredits,
}: Props) {
  const cost = calculateSearchCost({
    leadsCount,
    researchMode,
  })

  const hasEnough = currentCredits >= cost
  const isWarning = cost > 0 && currentCredits < cost + 10

  return (
    <div className={`rounded-lg border p-3 text-sm flex items-start gap-3 transition-colors ${hasEnough ? (isWarning ? 'bg-amber-500/10 border-amber-500/20' : 'bg-muted/50') : 'bg-destructive/10 border-destructive/20'}`}>
      <div className="mt-0.5">
        {hasEnough ? (
          <CheckCircle2 className={`h-4 w-4 ${isWarning ? 'text-amber-500' : 'text-primary'}`} />
        ) : (
          <AlertCircle className="h-4 w-4 text-destructive" />
        )}
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <p className="font-medium">
            This search will use <span className={!hasEnough ? 'text-destructive' : ''}>{cost} credit{cost !== 1 ? 's' : ''}</span>
          </p>
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>You have</span>
          <span className="font-medium">{currentCredits}</span>
        </div>
        <div className="flex justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
          <span>After search</span>
          <span className={`font-medium ${!hasEnough ? 'text-destructive' : ''}`}>
            {hasEnough ? currentCredits - cost : 0}
          </span>
        </div>
        {!hasEnough && (
          <p className="text-xs text-destructive pt-1">
            Not enough credits. Please reduce max results or upgrade plan.
          </p>
        )}
      </div>
    </div>
  )
}
