import { useState } from 'react'
import { useStorage } from '@plasmohq/storage/hook'
import type { PlasmoCSConfig } from 'plasmo'
import { saveLead, findEmail } from '../lib/api'

// Runs on all pages — shows a floating "Save" button
export const config: PlasmoCSConfig = {
  matches: ['<all_urls>'],
  exclude_matches: ['https://www.linkedin.com/*'],
  run_at: 'document_idle',
}

const PRIMARY = '#7C3AED'
const MUTED = '#6B7280'

export default function FloatingSaveButton() {
  const [apiKey] = useStorage<string>('leadhive_api_key')
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [email, setEmail] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [creditsLeft, setCreditsLeft] = useState<number | null>(null)

  if (!apiKey) return null

  const domain = window.location.hostname.replace(/^www\./, '')
  const companyName =
    document.querySelector('meta[property="og:site_name"]')?.getAttribute('content') ??
    document.querySelector('meta[name="application-name"]')?.getAttribute('content') ??
    domain

  async function handleFindEmail() {
    if (!apiKey) return
    setSearching(true)
    try {
      const result = await findEmail(apiKey, domain)
      if (result.email) setEmail(result.email)
      setCreditsLeft(result.creditsRemaining)
    } catch {
      // silent
    } finally {
      setSearching(false)
    }
  }

  async function handleSave() {
    if (!apiKey) return
    setSaving(true)
    setError(null)
    try {
      const result = await saveLead(apiKey, {
        companyName,
        companyDomain: domain,
        companyWebsite: window.location.origin,
        personEmail: email ?? undefined,
        source: 'website',
        sourceUrl: window.location.href,
      })
      setCreditsLeft(result.creditsRemaining)
      setSaved(true)
      setTimeout(() => { setSaved(false); setOpen(false) }, 2500)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 999999, fontFamily: 'system-ui, sans-serif' }}>
      {open && (
        <div style={{
          background: '#fff', border: `2px solid ${PRIMARY}`, borderRadius: 12,
          padding: 16, marginBottom: 10, width: 300,
          boxShadow: '0 4px 24px rgba(124,58,237,0.15)',
        }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: '#111' }}>
            {companyName}
          </div>
          <div style={{ fontSize: 12, color: MUTED, marginBottom: 12 }}>{domain}</div>

          {email ? (
            <div style={{ background: '#F3F0FF', borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 13, color: PRIMARY }}>
              ✉️ {email}
            </div>
          ) : (
            <button
              onClick={handleFindEmail}
              disabled={searching}
              style={{
                background: 'transparent', color: PRIMARY, border: `1px solid ${PRIMARY}`,
                borderRadius: 6, padding: '5px 12px', fontSize: 12, cursor: 'pointer',
                marginBottom: 10, fontWeight: 600,
              }}>
              {searching ? 'Searching…' : 'Find Email (1 credit)'}
            </button>
          )}

          {creditsLeft !== null && (
            <div style={{ fontSize: 11, color: MUTED, marginBottom: 8 }}>Credits: {creditsLeft}</div>
          )}
          {error && <div style={{ color: '#EF4444', fontSize: 12, marginBottom: 8 }}>{error}</div>}

          {saved ? (
            <div style={{ background: '#10B981', color: '#fff', borderRadius: 8, padding: '8px 0', textAlign: 'center', fontSize: 13, fontWeight: 600 }}>
              ✅ Saved!
            </div>
          ) : (
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                background: saving ? '#C4B5FD' : PRIMARY, color: '#fff', width: '100%',
                padding: '8px 0', border: 'none', borderRadius: 8,
                fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
              }}>
              {saving ? 'Saving…' : '+ Save to LeadHive'}
            </button>
          )}
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        title="Save to LeadHive"
        style={{
          background: PRIMARY, color: '#fff', border: 'none', borderRadius: '50%',
          width: 48, height: 48, fontSize: 22, cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(124,58,237,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
        🐝
      </button>
    </div>
  )
}
