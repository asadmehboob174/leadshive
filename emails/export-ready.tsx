import {
  Body, Button, Container, Head, Heading, Hr, Html, Preview, Text,
} from '@react-email/components'
import * as React from 'react'

interface ExportReadyEmailProps {
  name: string
  downloadUrl: string
  rowCount: number
}

export function ExportReadyEmail({ name, downloadUrl, rowCount }: ExportReadyEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`Your LeadHive export of ${rowCount} leads is ready to download`}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={h1}>Your export is ready</Heading>
          <Text style={text}>
            Hi {name}, your export of <strong>{rowCount} leads</strong> has been generated
            and is ready to download.
          </Text>
          <Button href={downloadUrl} style={button}>
            Download Export
          </Button>
          <Text style={note}>
            This link expires in 24 hours. Download it soon.
          </Text>
          <Hr style={hr} />
          <Text style={footer}>LeadHive · support@leadhive.com</Text>
        </Container>
      </Body>
    </Html>
  )
}

const body = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif' }
const container = { backgroundColor: '#ffffff', margin: '40px auto', padding: '40px', borderRadius: '8px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: '700', color: '#1e1b4b', margin: '0 0 24px' }
const text = { fontSize: '16px', lineHeight: '1.6', color: '#374151', margin: '0 0 24px' }
const button = { backgroundColor: '#7c3aed', color: '#ffffff', borderRadius: '6px', padding: '12px 24px', fontSize: '16px', fontWeight: '600', textDecoration: 'none', display: 'inline-block' }
const note = { fontSize: '13px', color: '#9ca3af', margin: '16px 0 0' }
const hr = { borderColor: '#e5e7eb', margin: '32px 0 24px' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '0' }
