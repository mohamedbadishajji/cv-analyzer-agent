'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useLanguage } from '@/i18n/LanguageContext'
import { Button } from '@/components/ui/Button'

export default function SignupPage() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signUp({ email, password })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    setSuccess(true)
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm text-center space-y-3"
        >
          <h1 className="font-serif text-2xl font-semibold">{t.auth.checkEmail}</h1>
          <p className="text-[var(--ink)]/60">
            {t.auth.checkEmailDesc} <strong>{email}</strong>.
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm space-y-8"
      >
        <h1 className="font-serif text-3xl font-semibold text-center">{t.auth.signupTitle}</h1>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wide text-[var(--ink)]/50 mb-2">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-[var(--line)] px-3 py-2.5 bg-white focus:outline-none focus:border-[var(--blueprint)] transition-colors"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wide text-[var(--ink)]/50 mb-2">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-[var(--line)] px-3 py-2.5 bg-white focus:outline-none focus:border-[var(--blueprint)] transition-colors"
            />
          </div>

          {error && <p className="text-sm text-[var(--correction)] font-mono">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? t.auth.signingUp : t.auth.signupButton}
          </Button>
        </form>

        <p className="text-sm text-center text-[var(--ink)]/60">
          {t.auth.hasAccount}{' '}
          <Link href="/login" className="underline text-[var(--blueprint)]">
            {t.auth.loginLink}
          </Link>
        </p>
      </motion.div>
    </div>
  )
}