import { useEffect, useState } from 'react'
import { useStorage } from '@plasmohq/storage/hook'
import type { PlasmoCSConfig, PlasmoGetInlineAnchor } from 'plasmo'
import { saveLead, findEmail } from '../lib/api'

// Only runs on LinkedIn profile pages
export const config: PlasmoCSConfig = {
  matches: ['https://www.linkedin.com/in/*'],
  run_at: 'document_idle',
}

// Attach next to the main profile card
export const getInlineAnchor: PlasmoGetInlineAnchor = () => ({
  element: document.querySelector('.pv-top-card') as Element,
  insertPosition: 'afterend',
})

type ProfileData = {
  personName?: string
  personTitle?: string
  companyName?: string
  personLinkedIn: string
  companyDomain?: string
}

function extractProfile(): ProfileData | null {
  try {
    const personName = document.querySelector('h1')?.textContent?.trim()
    const personTitle = document.querySelector('.text-body-medium')?.textContent?.trim()
    const companyEl =
      document.querySelector('[aria-label*="Current company"]') ??
      document.querySelector('.pv-text-details__right-panel-item-text')
    const companyName = companyEl?.textContent?.trim()

    if (!personName) return null

    return {
      personName,
      personTitle,
      companyName,
      personLinkedIn: window.location.href,
    }
  } catch {
    return null
  }
}

const PRIMARY = '#7C3AED'
const MUTED = '#6B7280'

export default function LinkedInProfilePanel() {
  const [apiKey] = useStorage<string>('leadhive_api_key')
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [emailSearched, setEmailSearched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [credits, setCredits] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const extracted = extractProfile()
    setProfile(extracted)
  }, [])

  async function handleFindEmail() {
    if (!apiKey || !profile?.companyName) return
    setEmailSearched(true)
    try {
      const result = await findEmail(apiKey, '', ['Procurement Manager', 'Purchasing Manager'])
      if (result.email) {
        setEmail(result.email)
        setCredits(result.creditsRemaining)
      }
    } catch {
      // silently fail
    }
  }

  async function handleSave() {
    if (!apiKey || !profile) return
    setSaving(true)
    setError(null)
    try {
      const result = await saveLead(apiKey, {
        companyName: profile.companyName ?? 'Unknown',
        personName: profile.personName,
        personTitle: profile.personTitle,
        personLinkedIn: profile.personLinkedIn,
        personEmail: email ?? undefined,
        source: 'linkedin',
        sourceUrl: profile.personLinkedIn,
      })
      setCredits(result.creditsRemaining)
      setSaved(true)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (!apiKey || !profile) return null

  const creditCost = 1 + (profile.personName ? 1 : 0) + (email ? 1 : 0) + 2 // +2 for linkedin

  return (
    <div style={{
      background: '#fff',
      border: `2px solid ${PRIMARY}`,
      borderRadius: 12,
      padding: 16,
      margin: '12px 0',
      fontFamily: 'system-ui, sans-serif',
      boxShadow: '0 4px 20px rgba(124,58,237,0.10)',
      maxWidth: 340,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{ background: PRIMARY, color: '#fff', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 700 }}>
          🐝 LeadHive
        </span>
      </div>

      <div style={{ marginBottom: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{profile.personName}</div>
        <div style={{ color: MUTED, fontSize: 13 }}>{profile.personTitle}</div>
        {profile.companyName && (
          <div style={{ color: PRIMARY, fontSize: 13, marginTop: 3 }}>🏢 {profile.companyName}</div>
        )}
      </div>

      {/* Email section */}
      <div style={{ background: '#F3F0FF', borderRadius: 8, padding: 10, marginBottom: 12 }}>
        {email ? (
          <>
            <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>EMAIL</div>
            <div style={{ color: PRIMARY, fontWeight: 600, fontSize: 13 }}>✉️ {email}</div>
          </>
        ) : emailSearched ? (
          <div style={{ color: MUTED, fontSize: 13 }}>No email found for this domain.</div>
        ) : (
          <button
            onClick={handleFindEmail}
            style={{
              background: 'transparent', color: PRIMARY, border: `1px solid ${PRIMARY}`,
              borderRadius: 6, padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 600,
            }}>
            Find Email (1 credit)
          </button>
        )}
      </div>

      {credits !== null && (
        <div style={{ fontSize: 12, color: MUTED, marginBottom: 8 }}>Credits remaining: {credits}</div>
      )}

      {error && <div style={{ color: '#EF4444', fontSize: 12, marginBottom: 8 }}>{error}</div>}

      {saved ? (
        <div style={{
          background: '#10B981', color: '#fff', borderRadius: 8,
          padding: '9px 0', textAlign: 'center', fontSize: 13, fontWeight: 600,
        }}>
          ✅ Saved to LeadHive!
        </div>
      ) : (
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            background: saving ? '#C4B5FD' : PRIMARY,
            color: '#fff', width: '100%', padding: '9px 0',
            border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600,
            cursor: saving ? 'not-allowed' : 'pointer',
          }}>
          {saving ? 'Saving…' : `+ Save Lead (${creditCost} credits)`}
        </button>
      )}
    </div>
  )
}
