import { db } from '@/lib/db'
import { users, credit_transactions } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

// RULE DB-1: all credit operations MUST be atomic transactions
export async function deductCredits(
  userId: string,
  amount: number,
  description: string,
  referenceId?: string,
): Promise<number> {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({ credits: users.credits, credits_used: users.credits_used })
      .from(users)
      .where(eq(users.id, userId))
      .for('update')

    if (!user) throw new Error('USER_NOT_FOUND')
    if (user.credits < amount) throw new Error('INSUFFICIENT_CREDITS')

    await tx
      .update(users)
      .set({
        credits: user.credits - amount,
        credits_used: user.credits_used + amount,
        updated_at: new Date(),
      })
      .where(eq(users.id, userId))

    await tx.insert(credit_transactions).values({
      user_id: userId,
      type: 'deduct',
      amount: -amount,
      description,
      reference_id: referenceId,
    })

    return user.credits - amount
  })
}

export async function addCredits(
  userId: string,
  amount: number,
  description: string,
  referenceId?: string,
): Promise<number> {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({ credits: users.credits })
      .from(users)
      .where(eq(users.id, userId))
      .for('update')

    if (!user) throw new Error('USER_NOT_FOUND')

    await tx
      .update(users)
      .set({ credits: user.credits + amount, updated_at: new Date() })
      .where(eq(users.id, userId))

    await tx
      .insert(credit_transactions)
      .values({
        user_id: userId,
        type: 'purchase',
        amount,
        description,
        reference_id: referenceId,
      })
      .onConflictDoNothing() // RULE PAY-2: idempotent

    return user.credits + amount
  })
}

export async function getUserCredits(userId: string): Promise<number> {
  const user = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.id, userId),
    columns: { credits: true },
  })
  return user?.credits ?? 0
}
