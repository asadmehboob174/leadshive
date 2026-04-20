import { Pool } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-serverless'
import * as schema from './schema'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgresql://user:pass@ep-placeholder.us-east-1.aws.neon.tech/leadhive?sslmode=require',
})
export const db = drizzle(pool, { schema })

export type DB = typeof db
