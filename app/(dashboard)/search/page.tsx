import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { SearchView } from '@/components/leads/search-view'

export const metadata: Metadata = { title: 'Search Leads' }

export default async function SearchPage() {
  const session = await auth()

  return (
    <SearchView
      plan={session?.user?.plan ?? 'free'}
      initialCredits={session?.user?.credits ?? 0}
    />
  )
}
