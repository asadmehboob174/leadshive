'use client'

import { useEffect, useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Users, UserPlus, Trash2, Crown } from 'lucide-react'
import { toast } from 'sonner'

interface TeamMember {
  id: string
  role: string
  joined_at: string
  user: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
}

interface TeamData {
  teamId: string | null
  teamName: string | null
  members: TeamMember[]
  isOwner: boolean
  plan: string
  teamSeats: number
  currentUserId: string
}

export default function TeamPage() {
  const [data, setData] = useState<TeamData | null>(null)
  const [loading, setLoading] = useState(true)
  const [inviteEmail, setInviteEmail] = useState('')
  const [isPending, startTransition] = useTransition()

  async function fetchTeam() {
    try {
      const res = await fetch('/api/settings/team')
      if (!res.ok) throw new Error('Failed to load')
      setData(await res.json())
    } catch {
      toast.error('Failed to load team data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTeam() }, [])

  function handleInvite() {
    if (!inviteEmail.trim()) return
    startTransition(async () => {
      try {
        const res = await fetch('/api/settings/team/invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: inviteEmail }),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error ?? 'Failed')
        toast.success(json.message ?? 'Invite sent!')
        setInviteEmail('')
        fetchTeam()
      } catch (err) {
        toast.error((err as Error).message)
      }
    })
  }

  function handleRemove(userId: string) {
    startTransition(async () => {
      try {
        const res = await fetch('/api/settings/team/remove', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error ?? 'Failed')
        toast.success('Member removed')
        fetchTeam()
      } catch (err) {
        toast.error((err as Error).message)
      }
    })
  }

  if (loading) {
    return (
      <div className="p-6 max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (!data) return null

  const seatLimit = data.teamSeats === -1 ? '∞' : data.teamSeats
  const seatsUsed = data.members.length
  const canInvite = data.teamSeats === -1 || seatsUsed < data.teamSeats

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team</h1>
        <p className="text-muted-foreground text-sm">
          Manage who has access to your LeadHive workspace.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4" />
            Team Members
            <Badge variant="secondary" className="ml-auto text-xs">
              {seatsUsed} / {seatLimit} seats
            </Badge>
          </CardTitle>
          <CardDescription>
            {data.plan === 'free'
              ? 'Free plan: 1 seat (just you). Upgrade to add teammates.'
              : `${data.name ?? 'Your team'} — ${data.plan} plan`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.members.map((m) => (
            <div key={m.id} className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={m.user.image ?? undefined} />
                <AvatarFallback className="text-xs">
                  {(m.user.name ?? m.user.email).slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{m.user.name ?? m.user.email}</p>
                <p className="text-xs text-muted-foreground truncate">{m.user.email}</p>
              </div>
              <Badge variant={m.role === 'owner' ? 'default' : 'secondary'} className="text-xs shrink-0">
                {m.role === 'owner' ? (
                  <span className="flex items-center gap-1"><Crown className="h-2.5 w-2.5" />Owner</span>
                ) : m.role}
              </Badge>
              {data.isOwner && m.user.id !== data.currentUserId && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={() => handleRemove(m.user.id)}
                  disabled={isPending}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {data.isOwner && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Invite Member
            </CardTitle>
            {!canInvite && (
              <CardDescription className="text-amber-600 dark:text-amber-400">
                Seat limit reached ({seatLimit} seats on {data.plan} plan).{' '}
                <a href="/credits" className="underline">Upgrade</a> to add more.
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor="inviteEmail" className="sr-only">Email address</Label>
                <Input
                  id="inviteEmail"
                  type="email"
                  placeholder="colleague@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
                  disabled={!canInvite || isPending}
                />
              </div>
              <Button onClick={handleInvite} disabled={!canInvite || isPending || !inviteEmail.trim()}>
                {isPending ? 'Inviting…' : 'Invite'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
