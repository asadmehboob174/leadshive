import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from '@react-email/components'
import * as React from 'react'

interface OutOfCreditsEmailProps {
  name: string
  plan: string
}

export function OutOfCreditsEmail({ name, plan }: OutOfCreditsEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>You&apos;ve used all your LeadHive credits — recharge to keep searching</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={h1}>You&apos;ve run out of credits</Heading>
          <Text style={text}>
            Hi {name}, your {plan} plan credits have been fully used.
            Your searches are paused until you top up.
          </Text>
          <Section style={optionBox}>
            <Text style={optionTitle}>Option 1: Buy a credit pack (instant)</Text>
            <Text style={optionDesc}>One-time purchase, no subscription required.</Text>
            <Button href={`${process.env.NEXT_PUBLIC_APP_URL}/credits`} style={button}>
              Buy Credits
            </Button>
          </Section>
          <Section style={optionBox}>
            <Text style={optionTitle}>Option 2: Upgrade your plan</Text>
            <Text style={optionDesc}>Get more monthly credits and unlock premium features.</Text>
            <Button href={`${process.env.NEXT_PUBLIC_APP_URL}/pricing`} style={outlineButton}>
              See Plans
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>LeadHive · support@leadhive.com</Text>
        </Container>
      </Body>
    </Html>
  )
}

const body = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif' }
const container = { backgroundColor: '#ffffff', margin: '40px auto', padding: '40px', borderRadius: '8px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: '700', color: '#b91c1c', margin: '0 0 24px' }
const text = { fontSize: '16px', lineHeight: '1.6', color: '#374151', margin: '0 0 24px' }
const optionBox = { border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px', margin: '0 0 16px' }
const optionTitle = { fontSize: '16px', fontWeight: '600', color: '#1e1b4b', margin: '0 0 4px' }
const optionDesc = { fontSize: '14px', color: '#6b7280', margin: '0 0 16px' }
const button = { backgroundColor: '#7c3aed', color: '#ffffff', borderRadius: '6px', padding: '12px 24px', fontSize: '14px', fontWeight: '600', textDecoration: 'none', display: 'inline-block' }
const outlineButton = { backgroundColor: 'transparent', color: '#7c3aed', borderRadius: '6px', padding: '10px 24px', fontSize: '14px', fontWeight: '600', textDecoration: 'none', display: 'inline-block', border: '2px solid #7c3aed' }
const hr = { borderColor: '#e5e7eb', margin: '32px 0 24px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0' }
