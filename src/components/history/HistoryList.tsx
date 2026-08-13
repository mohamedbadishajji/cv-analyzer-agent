'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useLanguage } from '@/i18n/LanguageContext'

interface CvUploadWithScore {
  id: string
  file_name: string
  created_at: string
  score?: number
}

export function HistoryList({ cvUploads }: { cvUploads: CvUploadWithScore[] }) {
  const { t } = useLanguage()

  return (
    <div className="max-w-2xl mx-auto px-4 py-14">
      <motion.h1
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="font-serif text-3xl font-semibold mb-10"
      >
        {t.history.title}
      </motion.h1>

      {cvUploads.length === 0 ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-[var(--ink)]/60 font-mono text-sm"
        >
          {t.history.empty}{' '}
          <Link href="/upload" className="underline text-[var(--blueprint)]">
            {t.history.firstAnalysis}
          </Link>
        </motion.p>
      ) : (
        <div className="space-y-1">
          {cvUploads.map((cv, i) => (
            <motion.div
              key={cv.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
            >
              <Link
                href={`/report/${cv.id}`}
                className="group flex justify-between items-center border-b border-[var(--line)] py-4 hover:border-[var(--blueprint)] transition-colors"
              >
                <div>
                  <p className="font-medium group-hover:text-[var(--blueprint)] transition-colors">
                    {cv.file_name}
                  </p>
                  <p className="text-xs font-mono text-[var(--ink)]/45 mt-1">
                    {new Date(cv.created_at).toLocaleDateString()}
                  </p>
                </div>
                {cv.score !== undefined && (
                  <span className="font-mono text-lg text-[var(--correction)]">
                    {cv.score}
                    <span className="text-xs text-[var(--ink)]/40">/100</span>
                  </span>
                )}
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}