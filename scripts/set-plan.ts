import { Pool } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-serverless'
import { eq } from 'drizzle-orm'
import { users } from '../lib/db/schema'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env' })

const email = process.argv[2]
const plan = process.argv[3] ?? 'growth'

if (!email) {
  console.error('Usage: npx tsx scripts/set-plan.ts <email> [plan]')
  process.exit(1)
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL! })
const db = drizzle(pool, { schema: { users } })

async function main() {
  const [updated] = await db
    .update(users)
    .set({ plan, credits: 100 })
    .where(eq(users.email, email))
    .returning({ id: users.id, email: users.email, plan: users.plan, credits: users.credits })

  if (updated) {
    console.log(`✅ Updated: ${updated.email} → plan: ${updated.plan}, credits: ${updated.credits}`)
  } else {
    console.error(`❌ No user found with email: ${email}`)
  }

  await pool.end()
}

main().catch((err) => { console.error(err); process.exit(1) })
