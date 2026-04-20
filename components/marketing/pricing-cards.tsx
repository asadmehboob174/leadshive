'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Check, Zap } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { PLANS } from '@/config/plans'

interface PlanFeature {
  label: string
  included: boolean
}

function getPlanFeatures(plan: (typeof PLANS)[keyof typeof PLANS]): PlanFeature[] {
  return [
    { label: `${plan.credits === 30 ? '30 (lifetime)' : plan.credits.toLocaleString() + '/mo'} credits`, included: true },
    { label: `Up to ${plan.maxLeadsPerSearch} leads/search`, included: true },
    { label: `${plan.maxSavedLists === -1 ? 'Unlimited' : plan.maxSavedLists} saved lists`, included: true },
    { label: 'CSV export', included: plan.canExportCSV },
    { label: 'Email verification', included: plan.canVerifyEmails },
    { label: 'LinkedIn data', included: plan.canUseLinkedIn },
    { label: 'Excel export', included: plan.canExportExcel },
    { label: `${plan.teamSeats === -1 ? 'Unlimited' : plan.teamSeats} team seat${plan.teamSeats === 1 ? '' : 's'}`, included: plan.teamSeats > 0 },
    { label: 'API access', included: plan.canAccessAPI },
    { label: 'White-label branding', included: plan.canWhiteLabel },
  ]
}

const POPULAR_PLAN = 'growth'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}
const card = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
}

interface PricingCardsProps {
  /** Show full detail (used on /pricing). Compact version on landing. */
  variant?: 'full' | 'compact'
}

export function PricingCards({ variant = 'compact' }: PricingCardsProps) {
  const planEntries = Object.entries(PLANS) as [keyof typeof PLANS, (typeof PLANS)[keyof typeof PLANS]][]

  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      className={cn(
        'grid gap-6',
        variant === 'compact'
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-5',
      )}
    >
      {planEntries.map(([key, plan]) => {
        const isPopular = key === POPULAR_PLAN
        const features = getPlanFeatures(plan)

        return (
          <motion.div
            key={key}
            variants={card}
            whileHover={{ scale: 1.02, transition: { duration: 0.15 } }}
            className={cn(
              'relative flex flex-col rounded-2xl border p-6',
              isPopular
                ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                : 'border-border bg-card',
            )}
          >
            {isPopular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gap-1 px-3">
                <Zap className="w-3 h-3" /> Most Popular
              </Badge>
            )}

            <div className="mb-5">
              <h3 className="font-bold text-lg text-foreground">{plan.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                {plan.price === 0 ? (
                  <span className="text-3xl font-bold text-foreground">Free</span>
                ) : (
                  <>
                    <span className="text-3xl font-bold text-foreground">${plan.price}</span>
                    <span className="text-sm text-muted-foreground">/month</span>
                  </>
                )}
              </div>
              {plan.monthlyReset && (
                <p className="text-xs text-muted-foreground mt-1">Credits reset monthly</p>
              )}
            </div>

            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: isPopular ? 'default' : 'outline' }),
                'w-full justify-center mb-5',
              )}
            >
              {plan.price === 0 ? 'Start Free' : `Get ${plan.name}`}
            </Link>

            <ul className="space-y-2.5 text-sm">
              {features
                .filter((f) => variant === 'full' || f.included)
                .slice(0, variant === 'compact' ? 6 : undefined)
                .map((f) => (
                  <li
                    key={f.label}
                    className={cn(
                      'flex items-center gap-2',
                      f.included ? 'text-foreground' : 'text-muted-foreground/50 line-through',
                    )}
                  >
                    <Check
                      className={cn(
                        'w-4 h-4 shrink-0',
                        f.included ? 'text-primary' : 'text-muted-foreground/30',
                      )}
                    />
                    {f.label}
                  </li>
                ))}
            </ul>

            {variant === 'compact' && (
              <Link
                href="/pricing"
                className="mt-4 text-xs text-primary hover:underline text-center block"
              >
                See full comparison →
              </Link>
            )}
          </motion.div>
        )
      })}
    </motion.div>
  )
}
