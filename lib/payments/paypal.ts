// PayPal Orders API v2
const PAYPAL_BASE = process.env.NODE_ENV === 'production'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com'

async function getAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID!
  const secret = process.env.PAYPAL_SECRET!
  const credentials = Buffer.from(`${clientId}:${secret}`).toString('base64')

  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })

  if (!res.ok) throw new Error(`PayPal auth failed: ${res.status}`)
  const data = await res.json() as { access_token: string }
  return data.access_token
}

export async function createPayPalOrder(p: {
  amountUsd: number
  description: string
  userId: string
  credits: number
}): Promise<{ id: string; approveUrl: string }> {
  const token = await getAccessToken()

  const res = await fetch(`${PAYPAL_BASE}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: { currency_code: 'USD', value: p.amountUsd.toFixed(2) },
        description: p.description,
        custom_id: JSON.stringify({ userId: p.userId, credits: p.credits }),
      }],
      application_context: {
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/credits?payment=success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/credits?payment=cancelled`,
      },
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`PayPal order creation failed: ${err}`)
  }

  const order = await res.json() as {
    id: string
    links: Array<{ rel: string; href: string }>
  }

  const approveUrl = order.links.find(l => l.rel === 'approve')?.href ?? ''
  return { id: order.id, approveUrl }
}

export async function capturePayPalOrder(orderId: string): Promise<{
  id: string
  status: string
  customId: string
}> {
  const token = await getAccessToken()

  const res = await fetch(`${PAYPAL_BASE}/v2/checkout/orders/${orderId}/capture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`PayPal capture failed: ${err}`)
  }

  const data = await res.json() as {
    id: string
    status: string
    purchase_units: Array<{ payments: { captures: Array<{ custom_id: string }> } }>
  }

  const customId = data.purchase_units[0]?.payments?.captures[0]?.custom_id ?? '{}'
  return { id: data.id, status: data.status, customId }
}

// Verify PayPal webhook signature using SDK verification endpoint
export async function verifyPayPalWebhook(p: {
  body: string
  headers: Headers
  webhookId: string
}): Promise<boolean> {
  const token = await getAccessToken()

  const transmissionId = p.headers.get('paypal-transmission-id') ?? ''
  const transmissionTime = p.headers.get('paypal-transmission-time') ?? ''
  const certUrl = p.headers.get('paypal-cert-url') ?? ''
  const transmissionSig = p.headers.get('paypal-transmission-sig') ?? ''
  const authAlgo = p.headers.get('paypal-auth-algo') ?? ''

  const res = await fetch(`${PAYPAL_BASE}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      transmission_id: transmissionId,
      transmission_time: transmissionTime,
      cert_url: certUrl,
      auth_algo: authAlgo,
      transmission_sig: transmissionSig,
      webhook_id: p.webhookId,
      webhook_event: JSON.parse(p.body),
    }),
  })

  if (!res.ok) return false
  const data = await res.json() as { verification_status: string }
  return data.verification_status === 'SUCCESS'
}
