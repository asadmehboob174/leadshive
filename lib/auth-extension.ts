import { compare } from 'bcryptjs'
import { randomBytes } from 'crypto'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import type { InferSelectModel } from 'drizzle-orm'

type User = InferSelectModel<typeof users>

// API keys are stored as bcrypt hashes. The last 4 chars are stored in plaintext
// for fast pre-filter: only users whose api_key_last_four matches are bcrypt-compared.
export async function verifyApiKey(headerVal: string | null): Promise<User | null> {
  if (!headerVal?.startsWith('Bearer lh_')) return null

  const token = headerVal.replace('Bearer ', '')
  if (token.length < 10) return null

  const lastFour = token.slice(-4)

  // Pre-filter by last-four to avoid bcrypt-comparing every user
  const candidates = await db.query.users.findMany({
    where: (u, { eq, and, isNotNull }) =>
      and(isNotNull(u.api_key_hash), eq(u.api_key_last_four, lastFour)),
  })

  for (const user of candidates) {
    if (user.api_key_hash && (await compare(token, user.api_key_hash))) {
      return user
    }
  }

  return null
}

// Generates a new API key — shown ONCE to the user, never stored in plaintext.
// Format: lh_ + 48 hex chars = 51 chars total
export function generateApiKey(): string {
  return 'lh_' + randomBytes(24).toString('hex')
}
