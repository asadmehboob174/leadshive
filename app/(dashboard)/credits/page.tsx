import { auth } from '@/lib/auth'
import { CreditsClient } from './credits-client'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Credits & Billing | LeadHive',
}

export default async function CreditsPage() {
  const session = await auth()

  return (
    <CreditsClient
      currentPlan={session?.user?.plan ?? 'free'}
      credits={session?.user?.credits ?? 0}
    />
  )
}
