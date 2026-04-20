import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { draftColdEmail } from '@/lib/api/grok'
import { searchRatelimit } from '@/lib/cache'

const DraftSchema = z.object({
  company_name: z.string().min(1).max(200),
  company_industry: z.string().max(100).optional(),
  company_country: z.string().max(100).optional(),
  company_description: z.string().max(500).optional(),
  person_name: z.string().max(200).optional(),
  person_title: z.string().max(200).optional(),
})

// Draft email is free — no credits deducted (Grok free tier covers cost)
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit: same as search (5/min per user)
  const { success } = await searchRatelimit.limit(`draft:${session.user.id}`)
  if (!success) return Response.json({ error: 'Too many requests. Wait a moment.' }, { status: 429 })

  const json = await request.json().catch(() => null)
  const body = DraftSchema.safeParse(json)
  if (!body.success) return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })

  // Fetch sender name from DB
  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: { name: true },
  })

  try {
    const draft = await draftColdEmail(
      { ...body.data, sender_name: user?.name ?? undefined },
      session.user.id,
    )
    return Response.json(draft)
  } catch (err) {
    const message = (err as Error).message
    if (message === 'DAILY_BUDGET_EXCEEDED') {
      return Response.json({ error: 'Service temporarily unavailable' }, { status: 503 })
    }
    return Response.json({ error: 'Failed to generate email. Try again.' }, { status: 500 })
  }
}
