import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const path = req.nextUrl.pathname

  const protectedPaths = [
    '/dashboard', '/search', '/leads', '/credits',
    '/settings', '/history', '/white-label', '/admin',
  ]
  const isProtected = protectedPaths.some((p) => path.startsWith(p))

  if (isProtected && !req.auth) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Admin-only guard
  if (path.startsWith('/admin') && req.auth?.user?.role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)'],
}
