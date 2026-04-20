import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { teams, team_members, users } from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { PLANS } from '@/config/plans'

const InviteSchema = z.object({
  email: z.string().email().max(300),
})

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const json = await request.json().catch(() => null)
  const body = InviteSchema.safeParse(json)
  if (!body.success) return Response.json({ error: 'Invalid email' }, { status: 400 })

  const plan = PLANS[(session.user.plan ?? 'free') as keyof typeof PLANS] ?? PLANS.free
  const userId = session.user.id

  // Find or create team owned by this user
  let team = await db.query.teams.findFirst({ where: eq(teams.owner_id, userId) })

  if (!team) {
    const [created] = await db.insert(teams).values({
      name: `${session.user.name ?? session.user.email}'s Team`,
      plan: session.user.plan ?? 'free',
      credits: 0,
      owner_id: userId,
    }).returning()
    team = created
    // Add owner as first member
    await db.insert(team_members).values({
      team_id: team.id,
      user_id: userId,
      role: 'owner',
    }).onConflictDoNothing()
  }

  // Check seat limit
  if (plan.teamSeats !== -1) {
    const memberCount = await db
      .select({ id: team_members.id })
      .from(team_members)
      .where(eq(team_members.team_id, team.id))
      .then((r) => r.length)

    if (memberCount >= plan.teamSeats) {
      return Response.json(
        { error: `Seat limit reached (${plan.teamSeats} on ${plan.name} plan). Upgrade to add more.`, code: 'SEAT_LIMIT' },
        { status: 403 }
      )
    }
  }

  // Find invited user
  const invitee = await db.query.users.findFirst({
    where: and(eq(users.email, body.data.email), isNull(users.deleted_at)),
  })

  if (!invitee) {
    // In production, send an email invite here. For now, return informative message.
    return Response.json({ message: `No LeadHive account found for ${body.data.email}. They must sign up first.` })
  }

  if (invitee.id === userId) {
    return Response.json({ error: 'Cannot invite yourself' }, { status: 400 })
  }

  await db.insert(team_members).values({
    team_id: team.id,
    user_id: invitee.id,
    role: 'member',
  }).onConflictDoNothing()

  return Response.json({ message: `${body.data.email} added to your team.` })
}
