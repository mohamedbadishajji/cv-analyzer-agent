'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/i18n/LanguageContext'
import { Button } from '@/components/ui/Button'

export function CvUploader() {
  const router = useRouter()
  const { language, setLanguage, t } = useLanguage()
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  function handleFileChange(selectedFile: File | null) {
    setError(null)
    if (selectedFile && selectedFile.type !== 'application/pdf') {
      setError(t.upload.errorNotPdf)
      return
    }
    setFile(selectedFile)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragActive(false)
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) handleFileChange(droppedFile)
  }

  async function handleSubmit() {
    if (!file) {
      setError(t.upload.errorNoFile)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('language', language)

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        const errorCode = data.code as keyof typeof t.errors | undefined
        const message = errorCode && t.errors[errorCode] ? t.errors[errorCode] : data.error
        throw new Error(message || t.errors.UNKNOWN)
      }

      router.push(`/report/${data.cvUploadId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.UNKNOWN)
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-8">
      <motion.div
        onDragOver={(e) => {
          e.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        animate={{
          borderColor: dragActive ? 'var(--blueprint)' : 'var(--line)',
          scale: dragActive ? 1.01 : 1,
        }}
        transition={{ duration: 0.15 }}
        className="relative border-2 border-dashed rounded-lg p-12 text-center bg-[var(--paper)]/60"
      >
        {/* Ligne de scan, visible seulement pendant le drag */}
        <AnimatePresence>
          {dragActive && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none"
            >
              <div
                className="absolute left-0 right-0 h-px"
                style={{
                  background: 'var(--blueprint)',
                  boxShadow: '0 0 12px 2px var(--blueprint)',
                  animation: 'scan-line 1.4s ease-in-out infinite',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              key="file"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
            >
              <p className="font-mono text-sm">{file.name}</p>
              <p className="text-xs text-[var(--ink)]/50 mt-1">
                {(file.size / 1024).toFixed(0)} KB
              </p>
              <button
                onClick={() => setFile(null)}
                className="text-xs underline mt-3 opacity-60 hover:opacity-100"
              >
                {t.upload.changeFile}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
            >
              <p className="mb-4 text-sm text-[var(--ink)]/70">{t.upload.dropzone}</p>
              <label className="inline-block cursor-pointer rounded-md bg-[var(--ink)] text-[var(--paper)] px-5 py-2.5 text-sm font-medium hover:-translate-y-0.5 transition-transform">
                {t.upload.chooseFile}
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                />
              </label>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div>
        <p className="text-xs font-mono uppercase tracking-wide text-[var(--ink)]/50 mb-2">
          {t.upload.language}
        </p>
        <div className="flex gap-2">
          {(['fr', 'en'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`relative px-4 py-2 rounded-md text-sm border transition-colors ${
                language === lang
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                  : 'border-[var(--line)] text-[var(--ink)]/70'
              }`}
            >
              {lang === 'fr' ? 'Français' : 'English'}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-sm text-[var(--correction)] font-mono"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <Button
        onClick={handleSubmit}
        disabled={!file || loading}
        className="w-full"
      >
        {loading ? t.upload.analyzing : t.upload.submit}
      </Button>
    </div>
  )
}