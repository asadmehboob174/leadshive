import type { Metadata } from 'next'
import Link from 'next/link'
import { signIn } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export const metadata: Metadata = {
  title: 'Get Started Free | LeadHive',
  description: 'Create your free LeadHive account and get 30 credits instantly. No credit card required.',
}

export default function RegisterPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          30 free credits — no credit card
        </div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Create your free account</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Start finding verified B2B leads in under 2 minutes.
        </p>
      </div>

      <div className="space-y-5">
        {/* Google OAuth */}
        <form
          action={async () => {
            'use server'
            await signIn('google', { redirectTo: '/dashboard' })
          }}
        >
          <Button type="submit" variant="outline" className="w-full h-11 gap-3 text-sm font-medium">
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign up with Google
          </Button>
        </form>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-3 text-muted-foreground tracking-wider">
              or sign up with email
            </span>
          </div>
        </div>

        {/* Magic link form */}
        <form
          action={async (formData: FormData) => {
            'use server'
            const email = formData.get('email') as string
            await signIn('resend', { email, redirectTo: '/dashboard' })
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium">
              Work email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              required
              autoComplete="email"
              className="h-11"
            />
          </div>
          <Button type="submit" className="w-full h-11 text-sm font-semibold shadow-sm shadow-primary/20">
            Get Started Free
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          We&apos;ll send a magic link — no password needed.
        </p>
      </div>

      {/* Sign-in CTA */}
      <div className="rounded-xl border border-border bg-muted/30 p-4 text-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline underline-offset-2"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
