import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { teams, team_members } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

const RemoveSchema = z.object({ userId: z.string().min(1) })

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const json = await request.json().catch(() => null)
  const body = RemoveSchema.safeParse(json)
  if (!body.success) return Response.json({ error: 'Invalid' }, { status: 400 })

  const team = await db.query.teams.findFirst({
    where: eq(teams.owner_id, session.user.id),
  })
  if (!team) return Response.json({ error: 'No team found' }, { status: 404 })

  // Cannot remove the owner
  if (body.data.userId === team.owner_id) {
    return Response.json({ error: 'Cannot remove the team owner' }, { status: 400 })
  }

  await db.delete(team_members).where(
    and(eq(team_members.team_id, team.id), eq(team_members.user_id, body.data.userId))
  )

  return Response.json({ ok: true })
}
