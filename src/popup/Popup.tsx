import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, Sparkles, Settings, Clock, ChevronRight } from 'lucide-react'
import type { TimePeriod, AnalysisResult } from '@/types'
import { useAnalysis } from '@/hooks/useAnalysis'
import { useLocale } from '@/hooks/useLocale'
import { storage } from '@/storage'
import { LoadingScreen } from '@/components/LoadingScreen'
import { ResultsPage } from '@/pages/ResultsPage'
import { WrappedPage } from '@/pages/WrappedPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { timeAgo, formatNumber } from '@/utils'

type View = 'home' | 'loading' | 'results' | 'wrapped' | 'settings'

export function Popup() {
  const [view, setView] = useState<View>('home')
  const [lastAnalysis, setLastAnalysis] = useState<AnalysisResult | null>(null)
  const [hasApiKey, setHasApiKey] = useState(false)
  const { locale, t, setLocale, ready } = useLocale()
  const { step, stepLabel, progress, error, result, run, reset } = useAnalysis(locale)

  useEffect(() => {
    storage.getLastAnalysis().then(a => { if (a) setLastAnalysis(a) })
    storage.getApiKey().then(k => setHasApiKey(!!k))
  }, [])

  async function analyze(period: TimePeriod) {
    setView('loading')
    const r = await run(period)
    if (r) {
      setLastAnalysis(r)
      setView('results')
    }
  }

  function goHome() {
    reset()
    setView('home')
  }

  function refreshAfterSettings() {
    storage.getApiKey().then(k => setHasApiKey(!!k))
    setView('home')
  }

  if (!ready) {
    return <div className="w-[380px] h-[520px] bg-surface-900" />
  }

  if (view === 'loading') {
    return (
      <div className="w-[400px] min-h-[560px]">
        <LoadingScreen step={step} progress={progress} label={stepLabel} t={t} />
        {error && (
          <div className="fixed bottom-4 left-4 right-4 bg-red-500/20 border border-red-500/30 rounded-xl p-4">
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={goHome} className="text-red-300 text-xs mt-2 underline">{t.goBack}</button>
          </div>
        )}
      </div>
    )
  }

  if (view === 'results' && (result || lastAnalysis)) {
    const r = result ?? lastAnalysis!
    return (
      <div className="w-[520px] min-h-[600px] max-h-[700px] overflow-hidden flex flex-col">
        <ResultsPage result={r} onWrapped={() => setView('wrapped')} t={t} />
      </div>
    )
  }

  if (view === 'wrapped' && (result || lastAnalysis)) {
    return (
      <div className="w-[400px] h-[700px]">
        <WrappedPage result={result ?? lastAnalysis!} onClose={() => setView('results')} t={t} />
      </div>
    )
  }

  if (view === 'settings') {
    return (
      <div className="w-[400px] min-h-[600px]">
        <SettingsPage onBack={refreshAfterSettings} t={t} locale={locale} setLocale={setLocale} />
      </div>
    )
  }

  // Home
  return (
    <div className="w-[380px] min-h-[520px] bg-surface-900 text-white relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 p-5 space-y-5">
        {/* Header */}
        <motion.div
          className="flex items-start justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center"
              style={{ boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}
            >
              <Brain size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">{t.appName}</h1>
              <p className="text-zinc-500 text-xs">{t.tagline}</p>
            </div>
          </div>
          <button
            onClick={() => setView('settings')}
            className="w-8 h-8 glass rounded-lg flex items-center justify-center text-zinc-500 hover:text-white transition-colors"
          >
            <Settings size={15} />
          </button>
        </motion.div>

        {/* No API key warning */}
        {!hasApiKey && (
          <motion.div
            className="glass rounded-xl p-4 border border-amber-500/20 bg-amber-500/5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-amber-400 text-xs font-medium mb-2">{t.apiKeyRequired}</p>
            <p className="text-zinc-500 text-xs mb-3">{t.apiKeyRequiredDesc}</p>
            <button onClick={() => setView('settings')} className="btn-primary text-xs py-1.5 px-3">
              {t.addApiKey}
            </button>
          </motion.div>
        )}

        {/* Analyze buttons */}
        <motion.div
          className="space-y-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <p className="text-zinc-600 text-xs uppercase tracking-wider">{t.analyzeTitle}</p>
          {(
            [
              { period: '7days' as TimePeriod, label: t.last7Days, desc: t.last7DaysDesc, emoji: '⚡' },
              { period: '30days' as TimePeriod, label: t.last30Days, desc: t.last30DaysDesc, emoji: '📊', popular: true },
              { period: '90days' as TimePeriod, label: t.last90Days, desc: t.last90DaysDesc, emoji: '🔬' },
            ]
          ).map(({ period, label, desc, emoji, popular }, i) => (
            <motion.button
              key={period}
              onClick={() => analyze(period)}
              disabled={!hasApiKey}
              className="w-full glass rounded-xl p-3.5 flex items-center justify-between group hover:bg-white/[0.06] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              whileHover={{ scale: hasApiKey ? 1.01 : 1 }}
              whileTap={{ scale: hasApiKey ? 0.98 : 1 }}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{emoji}</span>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{label}</span>
                    {popular && (
                      <span className="text-xs bg-indigo-600/30 text-indigo-400 px-1.5 py-0.5 rounded-full">{t.popular}</span>
                    )}
                  </div>
                  <span className="text-xs text-zinc-600">{desc}</span>
                </div>
              </div>
              <ChevronRight size={14} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
            </motion.button>
          ))}
        </motion.div>

        {/* Wrapped button */}
        <motion.button
          onClick={() => setView('wrapped')}
          disabled={!lastAnalysis}
          className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          whileHover={{ scale: lastAnalysis ? 1.01 : 1 }}
          whileTap={{ scale: lastAnalysis ? 0.98 : 1 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Sparkles size={15} />
          {t.generateWrapped}
        </motion.button>

        {/* Last analysis */}
        {lastAnalysis && (
          <motion.div
            className="glass rounded-xl p-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
                <Clock size={11} />
                <span>{t.lastAnalysis} · {timeAgo(lastAnalysis.analyzedAt)}</span>
              </div>
              <button
                onClick={() => setView('results')}
                className="text-indigo-400 text-xs hover:text-indigo-300 flex items-center gap-1"
              >
                {t.viewResults} <ChevronRight size={11} />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-zinc-500 text-xs">{t.personality}</p>
                <p className="text-white text-sm font-semibold mt-0.5">
                  {lastAnalysis.analysis.personalityType.emoji} {lastAnalysis.analysis.personalityType.type}
                </p>
              </div>
              <div className="w-px h-8 bg-white/5" />
              <div>
                <p className="text-zinc-500 text-xs">{t.curiosity}</p>
                <p className="text-white text-sm font-semibold mt-0.5">{lastAnalysis.analysis.scores.curiosity}</p>
              </div>
              <div className="w-px h-8 bg-white/5" />
              <div>
                <p className="text-zinc-500 text-xs">{t.visits}</p>
                <p className="text-white text-sm font-semibold mt-0.5">{formatNumber(lastAnalysis.stats.totalVisits)}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Privacy footer */}
        <p className="text-center text-zinc-700 text-xs">
          {t.privacyNote}
        </p>
      </div>
    </div>
  )
}
