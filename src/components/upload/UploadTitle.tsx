'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/i18n/LanguageContext'

export function UploadTitle() {
  const { t } = useLanguage()
  return (
    <motion.h1
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="font-serif text-3xl font-semibold mb-10 text-center"
    >
      {t.upload.title}
    </motion.h1>
  )
}