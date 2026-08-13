'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useLanguage } from '@/i18n/LanguageContext'

export function NavBar() {
  const router = useRouter()
  const pathname = usePathname()
  const { language, setLanguage, t } = useLanguage()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const links = [
    {
      href: '/upload',
      label: t.nav.newAnalysis,
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M12 18v-6M9 15h6" />
        </svg>
      ),
    },
    {
      href: '/history',
      label: t.nav.history,
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
      ),
    },
  ]

  return (
    <motion.nav
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative sticky top-0 z-30 bg-[var(--paper)]/85 backdrop-blur-sm"
    >
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: 'linear-gradient(to right, var(--blueprint), var(--correction))' }}
      />

      <div
        className={`flex items-center justify-between px-6 md:px-10 border-b border-[var(--line)] transition-[padding] duration-200 ${
          scrolled ? 'py-3' : 'py-5'
        }`}
      >
        <Link href="/upload" className="flex items-baseline gap-2 shrink-0">
          <span className="font-serif text-lg font-semibold tracking-tight">
            Verso<span className="text-[var(--correction)]">.</span>
          </span>
          <span className="hidden md:inline font-mono text-[10px] text-[var(--ink)]/35 tracking-wide">
            N° 0001
          </span>
        </Link>

        {/* Nav desktop */}
        <div className="hidden md:flex items-center gap-6 text-sm font-mono">
          {links.map((link) => {
            const active = pathname === link.href
            return (
              <Link key={link.href} href={link.href} className="relative flex items-center gap-1.5 py-1">
                <span className={active ? 'text-[var(--blueprint)]' : 'text-[var(--ink)]/40'}>
                  {link.icon}
                </span>
                <span className={active ? 'text-[var(--ink)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)] transition-colors'}>
                  {link.label}
                </span>
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute -bottom-1 left-0 right-0 h-px bg-[var(--blueprint)]"
                    transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                  />
                )}
              </Link>
            )
          })}

          <div className="flex border border-[var(--line)] rounded-md overflow-hidden">
            {(['fr', 'en'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className="relative px-2.5 py-1 text-xs uppercase"
              >
                {language === lang && (
                  <motion.span
                    layoutId="lang-pill"
                    className="absolute inset-0 bg-[var(--ink)]"
                    transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                  />
                )}
                <span className={`relative z-10 ${language === lang ? 'text-[var(--paper)]' : 'text-[var(--ink)]/70'}`}>
                  {lang}
                </span>
              </button>
            ))}
          </div>

          <span className="w-px h-4 bg-[var(--line)]" />

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-[var(--ink)]/50 hover:text-[var(--correction)] transition-colors"
            aria-label={t.nav.logout}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>{t.nav.logout}</span>
          </button>
        </div>

        {/* Bouton menu mobile */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden flex flex-col gap-1.5 p-2"
          aria-label="Menu"
        >
          <motion.span
            animate={{ rotate: menuOpen ? 45 : 0, y: menuOpen ? 6 : 0 }}
            className="block w-5 h-px bg-[var(--ink)]"
          />
          <motion.span
            animate={{ opacity: menuOpen ? 0 : 1 }}
            className="block w-5 h-px bg-[var(--ink)]"
          />
          <motion.span
            animate={{ rotate: menuOpen ? -45 : 0, y: menuOpen ? -6 : 0 }}
            className="block w-5 h-px bg-[var(--ink)]"
          />
        </button>
      </div>

      {/* Menu mobile déplié */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-b border-[var(--line)] bg-[var(--paper)]"
          >
            <div className="flex flex-col gap-4 px-6 py-5 font-mono text-sm">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 ${pathname === link.href ? 'text-[var(--blueprint)]' : 'text-[var(--ink)]/70'}`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
              <div className="flex gap-2 pt-2 border-t border-[var(--line)]">
                {(['fr', 'en'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1 rounded-md text-xs uppercase border ${
                      language === lang ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]' : 'border-[var(--line)]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-[var(--correction)] pt-2"
              >
                {t.nav.logout}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}