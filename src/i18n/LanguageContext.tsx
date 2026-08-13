'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import fr from './fr.json'
import en from './en.json'

type Language = 'fr' | 'en'
type Dictionary = typeof fr

const dictionaries: Record<Language, Dictionary> = { fr, en }

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: Dictionary
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export function LanguageProvider({
  children,
  initialLanguage,
}: {
  children: ReactNode
  initialLanguage: Language
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage)

  function setLanguage(lang: Language) {
    setLanguageState(lang)
    document.cookie = `language=${lang}; path=/; max-age=31536000`
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: dictionaries[language] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage doit être utilisé dans un LanguageProvider')
  }
  return context
}