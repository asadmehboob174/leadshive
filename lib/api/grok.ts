import { checkDailyBudget, logApiCost } from '@/lib/safety/circuit-breaker'

export interface DraftEmailParams {
  company_name: string
  company_industry?: string
  company_country?: string
  company_description?: string
  person_name?: string
  person_title?: string
  sender_name?: string
}

export interface DraftEmailResult {
  subject: string
  body: string
}

const GROK_BASE_URL = 'https://api.x.ai/v1'

export async function draftColdEmail(
  params: DraftEmailParams,
  userId: string,
): Promise<DraftEmailResult> {
  const apiKey = process.env.GROK_API_KEY
  if (!apiKey) throw new Error('GROK_API_KEY not configured')

  await checkDailyBudget()

  const recipientLine = [params.person_name, params.person_title]
    .filter(Boolean)
    .join(', ')

  const contextParts = [
    `Company: ${params.company_name}`,
    params.company_industry ? `Industry: ${params.company_industry}` : null,
    params.company_country ? `Country: ${params.company_country}` : null,
    params.company_description ? `About: ${params.company_description}` : null,
    recipientLine ? `Recipient: ${recipientLine}` : null,
    params.sender_name ? `Sender: ${params.sender_name}` : null,
  ].filter(Boolean).join('\n')

  const prompt = `You are an expert B2B sales copywriter. Write a short, personalized cold outreach email based on this lead data:

${contextParts}

Requirements:
- Subject line: compelling, under 60 characters, no spam words
- Body: 3–4 sentences max, conversational tone, NO buzzwords
- Mention the company name and/or role naturally
- End with a single low-friction CTA (e.g., "Would a quick 15-min call make sense?")
- Do NOT use placeholders like [your name] — use the sender name if provided
- Do NOT use exclamation marks

Respond in this exact JSON format:
{"subject":"...","body":"..."}`

  const response = await fetch(`${GROK_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'grok-3-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 400,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Grok API error ${response.status}: ${err}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content ?? ''

  // Log cost — grok-3-mini ~$0.0003 per call (estimate)
  await logApiCost({ apiName: 'grok', costUsd: 0.0003, userId, creditsUsed: 0 }).catch(() => {})

  try {
    const parsed = JSON.parse(content)
    if (!parsed.subject || !parsed.body) throw new Error('Invalid response shape')
    return { subject: parsed.subject, body: parsed.body }
  } catch {
    // Fallback: try to extract JSON from the response
    const match = content.match(/\{[\s\S]*\}/)
    if (match) {
      const parsed = JSON.parse(match[0])
      return { subject: parsed.subject, body: parsed.body }
    }
    throw new Error('Failed to parse Grok response as JSON')
  }
}
