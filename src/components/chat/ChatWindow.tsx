'use client'

import { useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { useLanguage } from '@/i18n/LanguageContext'

interface ChatWindowProps {
  sessionId: string
  initialMessages: { id: string; role: 'user' | 'assistant'; parts: { type: 'text'; text: string }[] }[]
}

export function ChatWindow({ sessionId, initialMessages }: ChatWindowProps) {
  const { t } = useLanguage()
  const [input, setInput] = useState('')

  const { messages, sendMessage, status } = useChat({
    id: sessionId,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: { sessionId },
    }),
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return
    sendMessage({ text: input })
    setInput('')
  }

  return (
    <div className="flex flex-col h-[75vh] max-w-2xl mx-auto">
      <h1 className="font-serif text-2xl font-semibold text-center mb-6">
        {t.chat.title}
      </h1>

      <div className="flex-1 overflow-y-auto space-y-4 p-5 border border-[var(--line)] rounded-t-lg bg-[var(--paper)]/60">
        {messages.length === 0 && (
          <p className="text-[var(--ink)]/40 text-sm text-center mt-10 font-mono">
            {t.chat.emptyState}
          </p>
        )}
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex items-end gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <span className="w-6 h-6 shrink-0 rounded-full bg-[var(--ink)] text-[var(--paper)] font-serif text-xs flex items-center justify-center">
                  V
                </span>
              )}
              <div
                className={`inline-block rounded-lg px-4 py-2.5 max-w-[80%] text-sm ${
                  message.role === 'user'
                    ? 'bg-[var(--ink)] text-[var(--paper)]'
                    : 'bg-white border border-[var(--line)] text-[var(--ink)]'
                }`}
              >
                {message.parts.map((part, i) =>
                  part.type === 'text' ? (
                    <div key={i} className="prose-chat">
                      <ReactMarkdown>{part.text}</ReactMarkdown>
                    </div>
                  ) : null
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {status === 'streaming' && (
          <p className="text-sm text-[var(--blueprint)] font-mono flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--blueprint)] animate-pulse" />
            {t.chat.thinking}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 p-3 border border-t-0 border-[var(--line)] rounded-b-lg bg-[var(--paper)]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chat.placeholder}
          className="flex-1 rounded-md border border-[var(--line)] px-3 py-2 bg-white text-sm focus:outline-none focus:border-[var(--blueprint)] transition-colors"
        />
        <motion.button
          type="submit"
          disabled={status === 'streaming'}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          className="rounded-md bg-[var(--ink)] text-[var(--paper)] px-5 py-2 text-sm font-medium disabled:opacity-40"
        >
          {t.chat.send}
        </motion.button>
      </form>
    </div>
  )
}