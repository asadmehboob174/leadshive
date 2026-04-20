import { Resend } from 'resend'
import { isSuppressed } from './suppression'
import { WelcomeEmail } from '@/emails/welcome'
import { LowCreditsEmail } from '@/emails/low-credits'
import { OutOfCreditsEmail } from '@/emails/out-of-credits'
import { PaymentConfirmationEmail } from '@/emails/payment-confirmation'
import { ExportReadyEmail } from '@/emails/export-ready'

// Lazy init — avoid throwing at module evaluation time during build
let _resend: Resend | null = null
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY!)
  return _resend
}
const FROM = () => `LeadHive <${process.env.RESEND_FROM_EMAIL ?? 'noreply@leadhive.com'}>`

async function send(p: {
  to: string
  subject: string
  react: React.ReactElement
}) {
  if (await isSuppressed(p.to)) return
  await getResend().emails.send({ from: FROM(), replyTo: 'support@leadhive.com', ...p })
}

export async function sendWelcomeEmail(email: string, name: string) {
  await send({
    to: email,
    subject: 'Welcome to LeadHive — 30 free credits ready',
    react: WelcomeEmail({ name, credits: 30 }),
  })
}

export async function sendLowCreditsEmail(email: string, name: string, credits: number, plan: string) {
  await send({
    to: email,
    subject: 'You\'re running low on LeadHive credits',
    react: LowCreditsEmail({ name, credits, plan }),
  })
}

export async function sendOutOfCreditsEmail(email: string, name: string, plan: string) {
  await send({
    to: email,
    subject: 'You\'ve used all your LeadHive credits',
    react: OutOfCreditsEmail({ name, plan }),
  })
}

export async function sendPaymentConfirmationEmail(
  email: string,
  name: string,
  amountUsd: number,
  creditsAdded: number,
) {
  await send({
    to: email,
    subject: 'Payment confirmed — credits added to your account',
    react: PaymentConfirmationEmail({ name, amountUsd, creditsAdded }),
  })
}

export async function sendExportReadyEmail(
  email: string,
  name: string,
  downloadUrl: string,
  rowCount: number,
) {
  await send({
    to: email,
    subject: 'Your LeadHive export is ready',
    react: ExportReadyEmail({ name, downloadUrl, rowCount }),
  })
}
