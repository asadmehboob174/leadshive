import {
  Body, Container, Head, Heading, Hr, Html, Preview, Section, Text,
} from '@react-email/components'
import * as React from 'react'

interface PaymentConfirmationEmailProps {
  name: string
  amountUsd: number
  creditsAdded: number
}

export function PaymentConfirmationEmail({ name, amountUsd, creditsAdded }: PaymentConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`Payment confirmed — ${creditsAdded} credits added to your LeadHive account`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={h1}>Payment confirmed</Heading>
          <Text style={text}>Hi {name}, your payment was successful.</Text>
          <Section style={receiptBox}>
            <Text style={receiptRow}>
              <span style={receiptLabel}>Amount paid</span>
              <span style={receiptValue}>${amountUsd.toFixed(2)} USD</span>
            </Text>
            <Hr style={innerHr} />
            <Text style={receiptRow}>
              <span style={receiptLabel}>Credits added</span>
              <span style={receiptValue}>{creditsAdded} credits</span>
            </Text>
          </Section>
          <Text style={text}>
            Your credits are now available in your account. Head to the search page to start
            finding leads.
          </Text>
          <Hr style={hr} />
          <Text style={footer}>
            Questions? Email us at support@leadhive.com · LeadHive
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const body = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif' }
const container = { backgroundColor: '#ffffff', margin: '40px auto', padding: '40px', borderRadius: '8px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: '700', color: '#166534', margin: '0 0 24px' }
const text = { fontSize: '16px', lineHeight: '1.6', color: '#374151', margin: '0 0 16px' }
const receiptBox = { backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '20px', margin: '24px 0' }
const receiptRow = { display: 'flex', justifyContent: 'space-between', fontSize: '16px', margin: '0' }
const receiptLabel = { color: '#6b7280' }
const receiptValue = { fontWeight: '700', color: '#166534' }
const innerHr = { borderColor: '#bbf7d0', margin: '12px 0' }
const hr = { borderColor: '#e5e7eb', margin: '32px 0 24px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0' }
