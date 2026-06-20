import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Key, CheckCircle, XCircle, Loader2, Shield, ArrowLeft, Globe, ExternalLink } from 'lucide-react'
import { storage } from '@/storage'
import { validateApiKey } from '@/services/gemini'
import type { Settings } from '@/types'
import type { Translations, Locale } from '@/i18n'
import { LOCALE_NAMES } from '@/i18n'

interface SettingsPageProps {
  onBack: () => void
  t: Translations
  locale: Locale
  setLocale: (l: Locale) => void
}

const LOCALE_FLAGS: Record<Locale, string> = {
  en: '🇬🇧',
  tr: '🇹🇷',
  de: '🇩🇪',
  pt: '🇵🇹',
  ru: '🇷🇺',
  ar: '🇸🇦',
  fr: '🇫🇷',
  es: '🇪🇸',
}

export function SettingsPage({ onBack, t, locale, setLocale }: SettingsPageProps) {
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState<Settings['model']>('gemini-2.5-flash')
  const [showKey, setShowKey] = useState(false)
  const [validating, setValidating] = useState(false)
  const [status, setStatus] = useState<'idle' | 'valid' | 'invalid'>('idle')
  const [saved, setSaved] = useState(false)
  const [langOpen, setLangOpen] = useState(false)

  useEffect(() => {
    storage.getSettings().then(s => {
      if (s) {
        setApiKey(s.geminiApiKey ?? '')
        setModel(s.model ?? 'gemini-2.5-flash')
        if (s.geminiApiKey) setStatus('valid')
      }
    })
  }, [])

  async function validate() {
    if (!apiKey.trim()) return
    setValidating(true)
    setStatus('idle')
    const ok = await validateApiKey(apiKey.trim(), model)
    setStatus(ok ? 'valid' : 'invalid')
    setValidating(false)
  }

  async function save() {
    await storage.saveSettings({ geminiApiKey: apiKey.trim(), model, locale })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function openTurquartz() {
    chrome.tabs?.create ? chrome.tabs.create({ url: 'https://turquartz.com' }) : window.open('https://turquartz.com', '_blank')
  }

  return (
    <div className="min-h-screen bg-surface-900 text-white" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/5">
        <button onClick={onBack} className="text-zinc-500 hover:text-white transition-colors">
          <ArrowLeft size={18} className={locale === 'ar' ? 'rotate-180' : ''} />
        </button>
        <h1 className="font-semibold text-white">{t.settings}</h1>
      </div>

      <div className="px-5 py-6 space-y-5 max-w-md mx-auto">
        {/* Language */}
        <motion.div
          className="glass rounded-2xl p-5 space-y-3 relative"
          style={{ zIndex: langOpen ? 50 : 1 }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-indigo-400" />
            <h2 className="font-semibold text-white">Language</h2>
          </div>
          <div className="relative">
            <button
              onClick={() => setLangOpen(v => !v)}
              className="w-full glass rounded-xl px-4 py-3 text-sm text-white flex items-center justify-between hover:bg-white/5 transition-colors"
            >
              <span className="flex items-center gap-2">
                <span>{LOCALE_FLAGS[locale]}</span>
                {LOCALE_NAMES[locale]}
              </span>
              <span className="text-zinc-500 text-xs">{langOpen ? '▲' : '▼'}</span>
            </button>
            {langOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute z-50 mt-1 w-full glass-strong rounded-xl overflow-hidden max-h-64 overflow-y-auto shadow-2xl"
              >
                {(Object.keys(LOCALE_NAMES) as Locale[]).map(l => (
                  <button
                    key={l}
                    onClick={() => { setLocale(l); setLangOpen(false) }}
                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-white/10 transition-colors ${
                      l === locale ? 'text-indigo-400 bg-indigo-500/10' : 'text-zinc-300'
                    }`}
                  >
                    <span>{LOCALE_FLAGS[l]}</span>
                    {LOCALE_NAMES[l]}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* API Key */}
        <motion.div
          className="glass rounded-2xl p-5 space-y-4 relative"
          style={{ zIndex: 1 }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <div className="flex items-center gap-2">
            <Key size={16} className="text-indigo-400" />
            <h2 className="font-semibold text-white">{t.geminiApiKey}</h2>
          </div>

          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => { setApiKey(e.target.value); setStatus('idle') }}
              placeholder="AIza..."
              className="w-full glass rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/50 transition-colors pr-24"
            />
            <button
              onClick={() => setShowKey(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
            >
              {showKey ? t.hide : t.show}
            </button>
          </div>

          {/* Status */}
          {status !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-2 text-sm ${status === 'valid' ? 'text-emerald-400' : 'text-red-400'}`}
            >
              {status === 'valid'
                ? <><CheckCircle size={14} /> {t.apiKeyValid}</>
                : <><XCircle size={14} /> {t.apiKeyInvalid}</>
              }
            </motion.div>
          )}

          <div className="flex gap-2">
            <button
              onClick={validate}
              disabled={!apiKey.trim() || validating}
              className="btn-ghost flex-1 flex items-center justify-center gap-2 text-sm disabled:opacity-40"
            >
              {validating ? <Loader2 size={14} className="animate-spin" /> : null}
              {t.testConnection}
            </button>
            <button
              onClick={save}
              disabled={!apiKey.trim()}
              className="btn-primary flex-1 text-sm disabled:opacity-40"
            >
              {saved ? t.saved : t.save}
            </button>
          </div>

          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noreferrer"
            className="text-indigo-400 text-xs hover:text-indigo-300 transition-colors"
          >
            {t.getApiKey}
          </a>
        </motion.div>

        {/* Model */}
        <motion.div
          className="glass rounded-2xl p-5 space-y-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="font-semibold text-white">{t.model}</h2>
          <div className="space-y-2">
            {(
              [
                { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', desc: t.modelFastDesc },
                { value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite', desc: t.modelLiteDesc },
              ] as const
            ).map(opt => (
              <button
                key={opt.value}
                onClick={() => setModel(opt.value)}
                className={`w-full text-left glass rounded-xl p-4 transition-all ${
                  model === opt.value ? 'border-indigo-500/40 bg-indigo-600/10' : 'hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{opt.label}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{opt.desc}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    model === opt.value ? 'border-indigo-400 bg-indigo-400' : 'border-zinc-600'
                  }`}>
                    {model === opt.value && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Privacy */}
        <motion.div
          className="glass rounded-2xl p-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="flex items-start gap-3">
            <Shield size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">{t.privacyTitle}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                {t.privacyDesc}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Turquartz badge */}
        <motion.button
          onClick={openTurquartz}
          className="w-full glass rounded-2xl p-4 flex items-center justify-center gap-2 hover:bg-white/[0.06] transition-colors group"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span className="text-zinc-500 text-xs group-hover:text-zinc-300 transition-colors">
            {t.developedBy}
          </span>
          <ExternalLink size={12} className="text-zinc-600 group-hover:text-indigo-400 transition-colors" />
        </motion.button>
      </div>
    </div>
  )
}
