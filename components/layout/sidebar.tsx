'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Search, BookMarked, History,
  CreditCard, Settings, LogOut, Zap, ArrowUpRight,
} from 'lucide-react'
import { signOutAction } from '@/lib/actions/auth'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const navItems = [
  { href: '/dashboard', label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/search',    label: 'Search Leads', icon: Search },
  { href: '/leads',     label: 'My Leads',     icon: BookMarked },
  { href: '/history',   label: 'History',      icon: History },
  { href: '/credits',   label: 'Credits',      icon: CreditCard },
  { href: '/settings',  label: 'Settings',     icon: Settings },
]

interface SidebarProps {
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
    plan?: string | null
    credits?: number | null
  }
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const initials = (user.name ?? user.email ?? 'U')
    .split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname.startsWith(href)

  const credits   = user.credits ?? 0
  const maxC      = 30
  const pct       = Math.min(100, (credits / maxC) * 100)
  const low       = credits < 10
  const plan      = user.plan ?? 'free'

  return (
    <aside className="hidden md:flex w-60 flex-col h-screen sticky top-0 select-none border-r border-border"
      style={{ background: 'hsl(var(--background))' }}
    >

      {/* ── Logo ──────────────────────────────── */}
      <div className="flex items-center gap-3 px-5 h-16 border-b shrink-0">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}
        >
          <Zap className="h-4 w-4 text-white" strokeWidth={2.5} />
        </div>
        <span className="text-[17px] font-extrabold tracking-tight"
          style={{ background: 'linear-gradient(90deg,#7c3aed,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
        >
          LeadHive
        </span>
      </div>

      {/* ── Nav ───────────────────────────────── */}
      <nav className="flex-1 px-3 pt-5 pb-2 space-y-0.5 overflow-y-auto">
        <p className="px-3 mb-3 text-[10px] font-bold tracking-[0.12em] uppercase text-muted-foreground/50">
          Navigation
        </p>

        {navItems.map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link key={href} href={href}
              className={[
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                active
                  ? 'text-white shadow-md shadow-violet-500/25'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/70',
              ].join(' ')}
              style={active ? { background: 'linear-gradient(135deg,#7c3aed,#9333ea)' } : {}}
            >
              <Icon className={`h-[17px] w-[17px] shrink-0 transition-colors ${active ? 'text-white' : 'text-muted-foreground/70 group-hover:text-foreground'}`} strokeWidth={active ? 2.2 : 1.8} />
              <span className="flex-1 leading-none">{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* ── Credits card ─────────────────────── */}
      <div className="px-3 pb-3">
        <div className={`rounded-2xl p-4 border ${low
          ? 'border-red-100 bg-gradient-to-br from-red-50 to-orange-50'
          : 'border-violet-100/80 bg-gradient-to-br from-violet-50/80 to-purple-50/80'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Credits left</p>
            <span className={`text-sm font-bold tabular-nums ${low ? 'text-red-600' : 'text-violet-700'}`}>{credits}</span>
          </div>

          {/* Bar */}
          <div className="h-1.5 rounded-full overflow-hidden mb-3"
            style={{ background: low ? '#fee2e2' : '#ede9fe' }}
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background: low
                  ? 'linear-gradient(90deg,#f87171,#fb923c)'
                  : 'linear-gradient(90deg,#7c3aed,#a855f7)',
              }}
            />
          </div>

          <Link href="/credits"
            className={`flex items-center gap-1 text-[11px] font-semibold ${low ? 'text-red-600 hover:text-red-700' : 'text-violet-600 hover:text-violet-700'}`}
          >
            <Zap className="h-3 w-3" />
            {low ? 'Buy more credits' : 'Manage credits'}
            <ArrowUpRight className="h-3 w-3 ml-auto" />
          </Link>
        </div>
      </div>

      {/* ── Profile ──────────────────────────── */}
      <div className="px-3 pb-4 border-t pt-3">
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/70 transition-colors text-left outline-none group">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={user.image ?? ''} alt={user.name ?? ''} />
              <AvatarFallback className="text-xs font-bold text-white"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate leading-snug">{user.name ?? 'User'}</p>
              <p className="text-[11px] text-muted-foreground truncate leading-snug">{user.email}</p>
            </div>

            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 capitalize"
              style={{ background: 'linear-gradient(135deg,#ede9fe,#f3e8ff)', color: '#7c3aed' }}
            >
              {plan}
            </span>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-52 mb-1">
            <div className="px-2 py-1.5 border-b mb-1">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <DropdownMenuItem onClick={() => router.push('/settings')}>
              <Settings className="h-4 w-4 mr-2" /> Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/settings/billing')}>
              <CreditCard className="h-4 w-4 mr-2" /> Billing
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => signOutAction()}>
              <LogOut className="h-4 w-4 mr-2" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  )
}
