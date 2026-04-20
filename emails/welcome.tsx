import {
  Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text,
} from '@react-email/components'
import * as React from 'react'

interface WelcomeEmailProps {
  name: string
  credits: number
}

export function WelcomeEmail({ name, credits }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`Welcome to LeadHive — ${credits} free credits are waiting for you`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={h1}>Welcome to LeadHive, {name}!</Heading>
          <Text style={text}>
            Your account is ready. You have <strong>{credits} free credits</strong> to start
            finding B2B leads for your business.
          </Text>
          <Section style={section}>
            <Text style={label}>What you can do with 30 credits:</Text>
            <Text style={item}>• Find 30 companies (1 credit each)</Text>
            <Text style={item}>• Find 10 full leads with email (3 credits each)</Text>
            <Text style={item}>• Mix and match based on your needs</Text>
          </Section>
          <Button href={`${process.env.NEXT_PUBLIC_APP_URL}/search`} style={button}>
            Start Your First Search
          </Button>
          <Hr style={hr} />
          <Text style={footer}>
            LeadHive · B2B Lead Generation · support@leadhive.com
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const body = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif' }
const container = { backgroundColor: '#ffffff', margin: '40px auto', padding: '40px', borderRadius: '8px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: '700', color: '#1e1b4b', margin: '0 0 24px' }
const text = { fontSize: '16px', lineHeight: '1.6', color: '#374151', margin: '0 0 16px' }
const section = { backgroundColor: '#f5f3ff', borderRadius: '8px', padding: '20px', margin: '24px 0' }
const label = { fontSize: '14px', fontWeight: '600', color: '#5b21b6', margin: '0 0 8px' }
const item = { fontSize: '14px', color: '#374151', margin: '4px 0' }
const button = { backgroundColor: '#7c3aed', color: '#ffffff', borderRadius: '6px', padding: '12px 24px', fontSize: '16px', fontWeight: '600', textDecoration: 'none', display: 'inline-block' }
const hr = { borderColor: '#e5e7eb', margin: '32px 0 24px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0' }
