import {
  Body, Button, Container, Head, Heading, Html, Preview, Text, Hr,
} from '@react-email/components'
import * as React from 'react'

interface LowCreditsEmailProps {
  name: string
  credits: number
  plan: string
}

export function LowCreditsEmail({ name, credits, plan }: LowCreditsEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`You have only ${credits} LeadHive credits remaining`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={h1}>Running low on credits</Heading>
          <Text style={text}>
            Hi {name}, you have <strong>{credits} credits remaining</strong> on your {plan} plan.
            That&apos;s less than 20% of your balance.
          </Text>
          <Text style={text}>
            Top up now to keep finding leads without interruption.
          </Text>
          <Button href={`${process.env.NEXT_PUBLIC_APP_URL}/credits`} style={button}>
            Buy More Credits
          </Button>
          <Text style={subtext}>
            Or upgrade your plan for a larger monthly credit allowance.
          </Text>
          <Button href={`${process.env.NEXT_PUBLIC_APP_URL}/pricing`} style={outlineButton}>
            View Plans
          </Button>
          <Hr style={hr} />
          <Text style={footer}>LeadHive · support@leadhive.com</Text>
        </Container>
      </Body>
    </Html>
  )
}

const body = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif' }
const container = { backgroundColor: '#ffffff', margin: '40px auto', padding: '40px', borderRadius: '8px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: '700', color: '#92400e', margin: '0 0 24px' }
const text = { fontSize: '16px', lineHeight: '1.6', color: '#374151', margin: '0 0 16px' }
const subtext = { fontSize: '14px', color: '#6b7280', margin: '16px 0 8px' }
const button = { backgroundColor: '#7c3aed', color: '#ffffff', borderRadius: '6px', padding: '12px 24px', fontSize: '16px', fontWeight: '600', textDecoration: 'none', display: 'inline-block' }
const outlineButton = { backgroundColor: 'transparent', color: '#7c3aed', borderRadius: '6px', padding: '10px 24px', fontSize: '14px', fontWeight: '600', textDecoration: 'none', display: 'inline-block', border: '2px solid #7c3aed' }
const hr = { borderColor: '#e5e7eb', margin: '32px 0 24px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0' }
