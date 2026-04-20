import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { white_labels } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { PLANS } from '@/config/plans'

const SetupSchema = z.object({
  brandName: z.string().min(1).max(200),
  customDomain: z.string().max(300).optional(),
  customSupportEmail: z.string().email().max(300).optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  customFooterText: z.string().max(500).optional(),
  hideLeadhiveBranding: z.boolean().optional(),
})

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const plan = PLANS[(session.user.plan ?? 'free') as keyof typeof PLANS] ?? PLANS.free
  if (!plan.canWhiteLabel) {
    return Response.json({ error: 'White label requires Business plan', code: 'UPGRADE_REQUIRED' }, { status: 403 })
  }

  const json = await request.json().catch(() => null)
  const body = SetupSchema.safeParse(json)
  if (!body.success) {
    return Response.json({ error: 'Invalid request', details: body.error.flatten() }, { status: 400 })
  }

  const { brandName, customDomain, customSupportEmail, primaryColor, secondaryColor, customFooterText, hideLeadhiveBranding } = body.data

  const [wl] = await db
    .insert(white_labels)
    .values({
      owner_user_id: session.user.id,
      brand_name: brandName,
      custom_domain: customDomain,
      custom_support_email: customSupportEmail,
      primary_color: primaryColor ?? '#7C3AED',
      secondary_color: secondaryColor ?? '#A78BFA',
      custom_footer_text: customFooterText,
      hide_leadhive_branding: hideLeadhiveBranding ?? false,
      is_active: true,
    })
    .onConflictDoUpdate({
      target: white_labels.owner_user_id,
      set: {
        brand_name: brandName,
        custom_domain: customDomain,
        custom_support_email: customSupportEmail,
        primary_color: primaryColor ?? '#7C3AED',
        secondary_color: secondaryColor ?? '#A78BFA',
        custom_footer_text: customFooterText,
        hide_leadhive_branding: hideLeadhiveBranding ?? false,
      },
    })
    .returning()

  return Response.json({ success: true, id: wl?.id })
}
