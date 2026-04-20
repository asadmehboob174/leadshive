import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { teams, team_members, users } from '@/lib/db/schema'
import { eq, and, isNull } from 'drizzle-orm'
import { PLANS } from '@/config/plans'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const plan = PLANS[(session.user.plan ?? 'free') as keyof typeof PLANS] ?? PLANS.free
  const userId = session.user.id

  // Find or return null for team owned by this user
  const team = await db.query.teams.findFirst({
    where: eq(teams.owner_id, userId),
  })

  if (!team) {
    // Return just the owner as a solo member
    return Response.json({
      teamId: null,
      teamName: null,
      members: [{
        id: 'solo',
        role: 'owner',
        joined_at: new Date().toISOString(),
        user: {
          id: session.user.id,
          name: session.user.name ?? null,
          email: session.user.email ?? '',
          image: session.user.image ?? null,
        },
      }],
      isOwner: true,
      plan: session.user.plan ?? 'free',
      teamSeats: plan.teamSeats,
      currentUserId: userId,
    })
  }

  const members = await db
    .select({
      id: team_members.id,
      role: team_members.role,
      joined_at: team_members.joined_at,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        image: users.image,
      },
    })
    .from(team_members)
    .innerJoin(users, and(eq(users.id, team_members.user_id), isNull(users.deleted_at)))
    .where(eq(team_members.team_id, team.id))

  return Response.json({
    teamId: team.id,
    teamName: team.name,
    members,
    isOwner: team.owner_id === userId,
    plan: session.user.plan ?? 'free',
    teamSeats: plan.teamSeats,
    currentUserId: userId,
  })
}
