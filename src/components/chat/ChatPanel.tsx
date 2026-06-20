import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Trash2, Bot, User } from 'lucide-react'
import type { AnalysisResult, ChatMessage } from '@/types'
import { chatWithHistory } from '@/services/gemini'
import { storage } from '@/storage'
import { buildContextSummary } from '@/utils'
import { Spinner } from '@/components/ui'
import type { Translations } from '@/i18n'

interface ChatPanelProps {
  result: AnalysisResult
  t: Translations
}

export function ChatPanel({ result, t }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const SUGGESTED = [t.suggested1, t.suggested2, t.suggested3, t.suggested4, t.suggested5, t.suggested6]

  useEffect(() => {
    storage.getChatSession().then(session => {
      if (session?.messages) setMessages(session.messages)
    })
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(text?: string) {
    const msg = (text ?? input).trim()
    if (!msg || loading) return
    setInput('')

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: msg,
      timestamp: Date.now(),
    }
    const updated = [...messages, userMsg]
    setMessages(updated)
    setLoading(true)

    try {
      const apiKey = await storage.getApiKey()
      const model = await storage.getModel()
      if (!apiKey) throw new Error('No API key')

      const context = buildContextSummary(result)
      const reply = await chatWithHistory(apiKey, model, msg, updated, context, t.promptLanguage)

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: reply,
        timestamp: Date.now(),
      }
      const final = [...updated, assistantMsg]
      setMessages(final)
      await storage.saveChatSession({ messages: final, analysisContext: result })
    } catch (err) {
      const errMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Error: ${err instanceof Error ? err.message : 'Something went wrong'}`,
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev, errMsg])
    } finally {
      setLoading(false)
    }
  }

  async function clear() {
    setMessages([])
    await storage.clearChatSession()
  }

  return (
    <div className="flex flex-col h-[calc(100vh-220px)] min-h-[400px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Bot size={16} className="text-indigo-400" />
            {t.chatTitle}
          </h3>
          <p className="text-zinc-500 text-xs mt-0.5">{t.chatSubtitle}</p>
        </div>
        {messages.length > 0 && (
          <button onClick={clear} className="text-zinc-600 hover:text-zinc-400 transition-colors">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.length === 0 && (
          <div className="space-y-3">
            <div className="glass rounded-2xl p-5 text-center">
              <div className="text-3xl mb-2">🧠</div>
              <p className="text-zinc-400 text-sm">{t.chatSubtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED.map(s => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="glass rounded-xl px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-white/10 transition-all text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user'
                  ? 'bg-indigo-600/30 text-indigo-400'
                  : 'bg-purple-600/30 text-purple-400'
              }`}>
                {msg.role === 'user' ? <User size={13} /> : <Bot size={13} />}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600/20 text-indigo-100 rounded-tr-md'
                    : 'glass text-zinc-200 rounded-tl-md'
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-purple-600/30 text-purple-400 flex items-center justify-center">
              <Bot size={13} />
            </div>
            <div className="glass rounded-2xl rounded-tl-md px-4 py-3 flex items-center gap-2">
              <Spinner size={14} color="#818cf8" />
              <span className="text-zinc-500 text-sm">{t.chatThinking}</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder={t.chatPlaceholder}
          className="flex-1 glass rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/50 transition-colors"
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="btn-primary px-3 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  )
}
