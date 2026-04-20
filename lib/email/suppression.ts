import { db } from '@/lib/db'
import { email_bounces } from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'

export async function isSuppressed(email: string): Promise<boolean> {
  const bounce = await db.query.email_bounces.findFirst({
    where: and(
      eq(email_bounces.email, email),
      eq(email_bounces.bounce_type, 'hard'),
    ),
  })
  return !!bounce
}
