import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { feature_flags } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

const PatchSchema = z.object({
  key: z.string().min(1).max(100),
  enabled: z.boolean(),
})

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 })

  const json = await request.json().catch(() => null)
  const body = PatchSchema.safeParse(json)
  if (!body.success) return Response.json({ error: 'Invalid' }, { status: 400 })

  await db
    .insert(feature_flags)
    .values({ key: body.data.key, enabled: body.data.enabled, updated_at: new Date() })
    .onConflictDoUpdate({
      target: feature_flags.key,
      set: { enabled: body.data.enabled, updated_at: new Date() },
    })

  return Response.json({ ok: true })
}
