import { useEffect, useState } from 'react'
import { useStorage } from '@plasmohq/storage/hook'
import { fetchMe, type MeResponse } from '../lib/api'

const PRIMARY = '#7C3AED'
const MUTED = '#6B7280'
const BG = '#FFFFFF'

export default function Popup() {
  const [apiKey, setApiKey] = useStorage<string>('leadhive_api_key')
  const [inputKey, setInputKey] = useState('')
  const [me, setMe] = useState<MeResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const BASE = process.env.PLASMO_PUBLIC_API_URL ?? 'https://app.leadhive.com'

  useEffect(() => {
    if (!apiKey) return
    setLoading(true)
    fetchMe(apiKey)
      .then(setMe)
      .catch(() => setError('Could not connect. Check your API key.'))
      .finally(() => setLoading(false))
  }, [apiKey])

  async function saveKey() {
    if (!inputKey.startsWith('lh_')) {
      setError('Key must start with lh_')
      return
    }
    await setApiKey(inputKey.trim())
    setInputKey('')
    setError(null)
  }

  if (!apiKey) {
    return (
      <div style={{ width: 320, padding: 20, fontFamily: 'system-ui, sans-serif', background: BG }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <div style={{ background: PRIMARY, color: '#fff', borderRadius: 8, padding: '4px 10px', fontWeight: 700, fontSize: 14 }}>
            🐝 LeadHive
          </div>
        </div>
        <p style={{ color: MUTED, fontSize: 13, marginBottom: 12 }}>
          Enter your API key to connect. Get it from{' '}
          <span style={{ color: PRIMARY, cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => chrome.tabs.create({ url: `${BASE}/settings/api-key` })}>
            Settings → API Key
          </span>
        </p>
        <input
          value={inputKey}
          onChange={(e) => setInputKey(e.target.value)}
          placeholder="lh_••••••••••••"
          style={{
            width: '100%', padding: '8px 12px', border: `1px solid #E5E7EB`,
            borderRadius: 8, fontSize: 13, marginBottom: 8, boxSizing: 'border-box',
          }}
        />
        {error && <p style={{ color: '#EF4444', fontSize: 12, marginBottom: 8 }}>{error}</p>}
        <button
          onClick={saveKey}
          style={{
            background: PRIMARY, color: '#fff', width: '100%', padding: '9px 0',
            border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer',
          }}>
          Connect
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{ width: 320, padding: 20, fontFamily: 'system-ui, sans-serif', textAlign: 'center', color: MUTED, fontSize: 13 }}>
        Loading…
      </div>
    )
  }

  return (
    <div style={{ width: 320, padding: 16, fontFamily: 'system-ui, sans-serif', background: BG }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: PRIMARY }}>🐝 LeadHive</div>
        <div style={{ background: '#F3F0FF', color: PRIMARY, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>
          {me?.credits ?? 0} credits
        </div>
      </div>

      {error && <p style={{ color: '#EF4444', fontSize: 12, marginBottom: 10 }}>{error}</p>}

      {/* Plan badge */}
      <p style={{ fontSize: 12, color: MUTED, marginBottom: 10, textTransform: 'capitalize' }}>
        Plan: <strong>{me?.plan ?? 'free'}</strong>
      </p>

      {/* Recent saves */}
      <p style={{ fontSize: 12, color: MUTED, marginBottom: 6 }}>Recently saved:</p>
      {!me?.recentSaves?.length ? (
        <p style={{ fontSize: 13, color: '#9CA3AF', marginBottom: 14 }}>
          Browse to LinkedIn or any company website to save leads.
        </p>
      ) : (
        <div style={{ marginBottom: 14 }}>
          {me.recentSaves.map((lead) => (
            <div key={lead.id} style={{ padding: '7px 0', borderBottom: '1px solid #F3F4F6', fontSize: 13 }}>
              <div style={{ fontWeight: 600 }}>{lead.person_name || lead.company_name}</div>
              {lead.person_title && <div style={{ color: MUTED }}>{lead.person_title}</div>}
              {lead.person_email && <div style={{ color: PRIMARY, fontSize: 12 }}>{lead.person_email}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <button
        onClick={() => chrome.tabs.create({ url: `${BASE}/dashboard` })}
        style={{
          background: PRIMARY, color: '#fff', width: '100%', padding: '9px 0',
          border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: 8,
        }}>
        Open Dashboard →
      </button>
      <button
        onClick={async () => { await setApiKey(''); setMe(null) }}
        style={{
          background: 'transparent', color: MUTED, width: '100%', padding: '7px 0',
          border: `1px solid #E5E7EB`, borderRadius: 8, fontSize: 12, cursor: 'pointer',
        }}>
        Disconnect
      </button>
    </div>
  )
}
