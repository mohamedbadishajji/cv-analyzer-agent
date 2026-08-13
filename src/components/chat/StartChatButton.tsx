'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/i18n/LanguageContext'
import { Button } from '@/components/ui/Button'

export function StartChatButton({ cvUploadId }: { cvUploadId: string }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    const res = await fetch('/api/chat/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvUploadId }),
    })
    const data = await res.json()
    if (data.sessionId) {
      router.push(`/chat/${data.sessionId}`)
    } else {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleClick} disabled={loading} className="w-full">
      {loading ? t.report.openingChat : t.report.startChat}
    </Button>
  )
}