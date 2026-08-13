'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useLanguage } from '@/i18n/LanguageContext'
import { Button } from '@/components/ui/Button'

export default function LoginPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    router.push('/upload')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm space-y-8"
      >
        <h1 className="font-serif text-3xl font-semibold text-center">{t.auth.loginTitle}</h1>

        <form onSubmit={handleLogin} className="space-y-4">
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-[var(--line)] px-3 py-2.5 bg-white focus:outline-none focus:border-[var(--blueprint)] transition-colors"
            />
          </div>

          {error && <p className="text-sm text-[var(--correction)] font-mono">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? t.auth.loggingIn : t.auth.loginButton}
          </Button>
        </form>

        <p className="text-sm text-center text-[var(--ink)]/60">
          {t.auth.noAccount}{' '}
          <Link href="/signup" className="underline text-[var(--blueprint)]">
            {t.auth.signupLink}
          </Link>
        </p>
      </motion.div>
    </div>
  )
}