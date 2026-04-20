import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { hash } from 'bcryptjs'
import { generateApiKey } from '@/lib/auth-extension'
import { authRatelimit } from '@/lib/cache'

export async function POST() {
  // RULE AUTH-2: session server-side only
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Rate-limit: max 3 rotations per 10 min to prevent abuse
  const { success } = await authRatelimit.limit(`rotate:${session.user.id}`)
  if (!success) {
    return Response.json({ error: 'Too many requests. Try again in a few minutes.' }, { status: 429 })
  }

  const plainKey = generateApiKey()
  const keyHash = await hash(plainKey, 10)
  const lastFour = plainKey.slice(-4)

  await db
    .update(users)
    .set({
      api_key_hash: keyHash,
      api_key_last_four: lastFour,
      api_key_created_at: new Date(),
      updated_at: new Date(),
    })
    .where(eq(users.id, session.user.id))

  // RULE SEC-1: return the plaintext key ONCE — never stored, never returned again
  return Response.json({ key: plainKey, lastFour })
}
