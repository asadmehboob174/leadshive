import { db } from '@/lib/db'
import { email_bounces } from '@/lib/db/schema'
import crypto from 'crypto'

// Verify Resend webhook signature
function verifyResendSignature(body: string, signature: string | null, secret: string): boolean {
  if (!signature) return false
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex')
  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length) return false
  return crypto.timingSafeEqual(sigBuf, expBuf)
}

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('svix-signature') ?? request.headers.get('webhook-signature')

  const secret = process.env.RESEND_WEBHOOK_SECRET
  if (secret && !verifyResendSignature(body, signature, secret)) {
    return new Response('Unauthorized', { status: 401 })
  }

  let event: { type: string; data: Record<string, unknown> }
  try {
    event = JSON.parse(body) as typeof event
  } catch {
    return new Response('Bad Request', { status: 400 })
  }

  if (event.type === 'email.bounced') {
    const email = (event.data.to as string[])?.[0] ?? event.data.to as string
    await db.insert(email_bounces).values({
      email,
      bounce_type: 'hard',
      reason: event.data.bounce_description as string | undefined,
    }).onConflictDoNothing()
  }

  if (event.type === 'email.complained') {
    const email = (event.data.to as string[])?.[0] ?? event.data.to as string
    await db.insert(email_bounces).values({
      email,
      bounce_type: 'complaint',
      reason: 'spam complaint',
    }).onConflictDoNothing()
  }

  return Response.json({ ok: true })
}
