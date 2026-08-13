'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/i18n/LanguageContext'
import { StartChatButton } from '@/components/chat/StartChatButton'
import type { CvAnalysis } from '@/types/cv'

interface ReportViewProps {
  fileName: string
  createdAt: string
  cvUploadId: string
  analysis: CvAnalysis
}

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
}

export function ReportView({ fileName, createdAt, cvUploadId, analysis }: ReportViewProps) {
  const { t } = useLanguage()

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-14 space-y-14">
      {/* En-tête document */}
      <motion.div {...fadeUp} transition={{ duration: 0.3 }}>
        <p className="font-mono text-xs uppercase tracking-wide text-[var(--ink)]/50 mb-1">
          {t.report.analyzedOn} {new Date(createdAt).toLocaleDateString()}
        </p>
        <h1 className="font-serif text-3xl font-semibold">{fileName}</h1>
      </motion.div>

      {/* Tampon de score */}
      <motion.div
        initial={{ opacity: 0, scale: 1.4, rotate: -6 }}
        animate={{ opacity: 1, scale: 1, rotate: -6 }}
        transition={{ duration: 0.5, delay: 0.15, ease: [0.34, 1.56, 0.64, 1] }}
        className="flex justify-center"
      >
        <div className="relative w-40 h-40 rounded-full border-4 border-[var(--correction)] flex flex-col items-center justify-center">
          <span className="font-mono text-4xl font-semibold text-[var(--correction)]">
            {analysis.overallScore}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--correction)]/70">
            / 100
          </span>
        </div>
      </motion.div>

      {/* Résumé */}
      <motion.div {...fadeUp} transition={{ duration: 0.3, delay: 0.1 }}>
        <h2 className="font-mono text-xs uppercase tracking-wide text-[var(--ink)]/50 mb-3">
          {t.report.summary}
        </h2>
        <p className="text-[var(--ink)]/85 leading-relaxed font-serif text-lg">
          {analysis.summary}
        </p>
      </motion.div>

      {/* Sections détaillées */}
      <div>
        <h2 className="font-mono text-xs uppercase tracking-wide text-[var(--ink)]/50 mb-3">
          {t.report.sectionDetail}
        </h2>
        <div className="space-y-2">
          {Object.entries(analysis.sections).map(([key, section], i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
              className="border-l-2 border-[var(--line)] pl-4 py-2 hover:border-[var(--blueprint)] transition-colors"
            >
              <div className="flex justify-between items-baseline mb-1">
                <span className="font-medium capitalize">{key}</span>
                <span className="font-mono text-sm text-[var(--blueprint)]">
                  {section.score}/100
                </span>
              </div>
              <p className="text-sm text-[var(--ink)]/65">{section.comment}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Points forts */}
      <div>
        <h2 className="font-mono text-xs uppercase tracking-wide text-[var(--sage)] mb-3">
          {t.report.strengths}
        </h2>
        <ul className="space-y-2">
          {analysis.strengths.map((s, i) => (
            <li key={i} className="flex gap-3 text-[var(--ink)]/85">
              <span className="text-[var(--sage)] mt-1">+</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Points faibles */}
      <div>
        <h2 className="font-mono text-xs uppercase tracking-wide text-[var(--correction)] mb-3">
          {t.report.weaknesses}
        </h2>
        <ul className="space-y-2">
          {analysis.weaknesses.map((w, i) => (
            <li key={i} className="flex gap-3 text-[var(--ink)]/85">
              <span className="text-[var(--correction)] mt-1">−</span>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Projets suggérés */}
      <div>
        <h2 className="font-mono text-xs uppercase tracking-wide text-[var(--ink)]/50 mb-3">
          {t.report.suggestedProjects}
        </h2>
        <ul className="space-y-2">
          {analysis.suggestedProjects.map((p, i) => (
            <li key={i} className="flex gap-3 text-[var(--ink)]/85">
              <span className="text-[var(--blueprint)] mt-1">→</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Compétences suggérées */}
      <div>
        <h2 className="font-mono text-xs uppercase tracking-wide text-[var(--ink)]/50 mb-3">
          {t.report.suggestedSkills}
        </h2>
        <div className="flex flex-wrap gap-2">
          {analysis.suggestedSkills.map((skill, i) => (
            <span
              key={i}
              className="border border-[var(--line)] font-mono text-xs px-3 py-1.5 rounded-full"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-6">
        <StartChatButton cvUploadId={cvUploadId} />
      </div>
    </div>
  )
}