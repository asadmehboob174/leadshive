import { auth } from '@/lib/auth'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  return (
    <>
      <Navbar isAuthenticated={!!session?.user} />
      <main>{children}</main>
      <Footer />
    </>
  )
}
