import { auth } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  User, CreditCard, Bell, Shield, Download,
  Users, Key, ChevronRight, Zap, Mail,
  CheckCircle2, Clock, ArrowRight,
} from 'lucide-react'
import Link from 'next/link'
import GdprActions from './gdpr-actions'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Settings | LeadHive',
}

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user) return null

  const credits  = session.user.credits ?? 0
  const plan     = session.user.plan ?? 'free'
  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1)

  return (
    <div className="min-h-full bg-muted/20">

      {/* ── Sticky header ─────────────────────── */}
      <div className="border-b bg-background/80 backdrop-blur px-6 h-16 flex items-center sticky top-0 z-10">
        <div className="max-w-3xl mx-auto w-full">
          <h1 className="text-[15px] font-bold text-foreground leading-tight">Settings</h1>
          <p className="text-xs text-muted-foreground leading-tight">Manage your account and preferences</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-4">

        {/* ── Profile card ──────────────────────── */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          {/* Card header */}
          <div className="px-6 py-4 border-b flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}
            >
              <User className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Profile</p>
              <p className="text-xs text-muted-foreground">Your account information</p>
            </div>
          </div>

          {/* Avatar + name row */}
          <div className="px-6 py-5 flex items-center gap-4 border-b">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-lg font-bold shrink-0"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}
            >
              {(session.user.name ?? session.user.email ?? 'U').slice(0, 1).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-semibold text-foreground truncate">
                {session.user.name ?? 'User'}
              </p>
              <p className="text-sm text-muted-foreground truncate flex items-center gap-1.5 mt-0.5">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                {session.user.email}
              </p>
            </div>
            <span className="shrink-0 text-xs font-bold px-3 py-1 rounded-full capitalize"
              style={{ background: 'linear-gradient(135deg,#ede9fe,#f3e8ff)', color: '#7c3aed' }}
            >
              {planLabel}
            </span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 divide-x">
            <div className="px-6 py-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Current Plan</p>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-violet-500" />
                <span className="text-sm font-semibold text-foreground capitalize">{planLabel}</span>
                {plan === 'free' && (
                  <Link href="/credits" className="text-xs text-violet-600 hover:text-violet-700 font-medium ml-1">
                    Upgrade →
                  </Link>
                )}
              </div>
            </div>
            <div className="px-6 py-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Credits Remaining</p>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                <span className="text-sm font-semibold text-foreground">{credits.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground">credits</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Navigation cards ──────────────────── */}
        {[
          {
            icon: CreditCard,
            label: 'Billing',
            desc: 'Manage your subscription and credit history',
            href: '/settings/billing',
            linkText: 'View billing & transactions',
            gradient: 'linear-gradient(135deg,#0ea5e9,#06b6d4)',
            iconBg: 'bg-sky-100',
            iconColor: 'text-sky-600',
          },
          {
            icon: Users,
            label: 'Team',
            desc: 'Manage workspace members and invite collaborators',
            href: '/settings/team',
            linkText: 'View team & invite members',
            gradient: 'linear-gradient(135deg,#10b981,#059669)',
            iconBg: 'bg-emerald-100',
            iconColor: 'text-emerald-600',
          },
        ].map(({ icon: Icon, label, desc, href, linkText, gradient, iconBg, iconColor }) => (
          <Link key={href} href={href} className="block">
            <div className="rounded-2xl border bg-card overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 group">
              <div className="px-6 py-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: gradient }}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                  <p className="text-xs font-medium text-violet-600 mt-2 flex items-center gap-1 group-hover:gap-2 transition-all">
                    {linkText} <ArrowRight className="h-3 w-3" />
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground/40 shrink-0 group-hover:text-muted-foreground transition-colors" />
              </div>
            </div>
          </Link>
        ))}

        {/* ── Notifications ─────────────────────── */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="px-6 py-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-amber-100">
              <Bell className="h-5 w-5 text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">Notifications</p>
              <p className="text-xs text-muted-foreground mt-0.5">Email notification preferences</p>
            </div>
            <div className="flex items-center gap-2 shrink-0 px-3 py-1.5 rounded-full bg-muted/70">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-medium">Coming soon</span>
            </div>
          </div>
        </div>

        {/* ── Security ──────────────────────────── */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-slate-100">
              <Shield className="h-4 w-4 text-slate-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Security</p>
              <p className="text-xs text-muted-foreground">Account security settings</p>
            </div>
          </div>

          <div className="px-6 py-4 flex items-center justify-between border-b">
            <div>
              <p className="text-sm font-medium text-foreground">Authentication method</p>
              <p className="text-xs text-muted-foreground mt-0.5">Signed in via Google OAuth — no password needed</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
              <CheckCircle2 className="h-3.5 w-3.5" /> Secured
            </span>
          </div>

          <Link href="/settings/api-key" className="group flex items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
              <Key className="h-4 w-4 text-violet-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">API Key</p>
              <p className="text-xs text-muted-foreground mt-0.5">Manage your developer API access</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors shrink-0" />
          </Link>
        </div>

        {/* ── GDPR / Data ───────────────────────── */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-red-100">
              <Download className="h-4 w-4 text-red-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Your Data</p>
              <p className="text-xs text-muted-foreground">Download or delete your account (GDPR)</p>
            </div>
          </div>
          <div className="px-6 py-5">
            <GdprActions />
          </div>
        </div>

      </div>
    </div>
  )
}
