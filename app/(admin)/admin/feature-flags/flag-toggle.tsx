'use client'

import { useState, useTransition } from 'react'
import { Switch } from '@/components/ui/switch'

export default function FeatureFlagToggle({ flagKey, enabled }: { flagKey: string; enabled: boolean }) {
  const [on, setOn] = useState(enabled)
  const [isPending, startTransition] = useTransition()

  function toggle() {
    const next = !on
    setOn(next)
    startTransition(async () => {
      await fetch('/api/admin/feature-flags', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: flagKey, enabled: next }),
      })
    })
  }

  return (
    <Switch
      checked={on}
      onCheckedChange={toggle}
      disabled={isPending}
      aria-label={`Toggle ${flagKey}`}
    />
  )
}
