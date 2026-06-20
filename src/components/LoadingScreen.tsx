import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle } from 'lucide-react'
import type { AnalysisStep } from '@/hooks/useAnalysis'
import type { Translations } from '@/i18n'

const STEP_ORDER: AnalysisStep[] = [
  'collecting', 'cleaning', 'detecting', 'analyzing', 'contacting', 'generating', 'creating',
]

const STEP_EMOJI: Record<string, string> = {
  collecting: '📡',
  cleaning: '🧹',
  detecting: '🔍',
  analyzing: '📊',
  contacting: '🤖',
  generating: '✨',
  creating: '🎨',
}

interface LoadingScreenProps {
  step: AnalysisStep
  progress: number
  label: string
  t: Translations
}

export function LoadingScreen({ step, progress, label, t }: LoadingScreenProps) {
  const currentIdx = STEP_ORDER.indexOf(step as AnalysisStep)

  const steps = [
    { key: 'collecting', label: t.stepCollecting, emoji: STEP_EMOJI.collecting },
    { key: 'cleaning', label: t.stepCleaning, emoji: STEP_EMOJI.cleaning },
    { key: 'detecting', label: t.stepDetecting, emoji: STEP_EMOJI.detecting },
    { key: 'analyzing', label: t.stepAnalyzing, emoji: STEP_EMOJI.analyzing },
    { key: 'contacting', label: t.stepContacting, emoji: STEP_EMOJI.contacting },
    { key: 'generating', label: t.stepGenerating, emoji: STEP_EMOJI.generating },
    { key: 'creating', label: t.stepCreating, emoji: STEP_EMOJI.creating },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      {/* Ambient glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
        <div className="absolute top-2/3 left-1/3 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-sm space-y-10">
        {/* Brain icon */}
        <div className="flex flex-col items-center gap-4">
          <motion.div
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-4xl"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ boxShadow: '0 0 40px rgba(99,102,241,0.4)' }}
          >
            🧠
          </motion.div>
          <div className="text-center">
            <h2 className="text-xl font-bold text-white">{t.loadingTitle}</h2>
            <p className="text-zinc-500 text-sm mt-1">{t.loadingSubtitle}</p>
          </div>
        </div>

        {/* Current step label */}
        <AnimatePresence mode="wait">
          <motion.div
            key={label}
            className="text-center"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-indigo-400 font-medium text-sm">{label}</p>
          </motion.div>
        </AnimatePresence>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-zinc-600">
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              style={{ boxShadow: '0 0 10px rgba(99,102,241,0.6)' }}
            />
          </div>
        </div>

        {/* Steps list */}
        <div className="space-y-2.5">
          {steps.map((s, idx) => {
            const isDone = idx < currentIdx
            const isActive = idx === currentIdx
            const isPending = idx > currentIdx

            return (
              <motion.div
                key={s.key}
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: isPending ? 0.3 : 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
                  {isDone ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring' }}
                    >
                      <CheckCircle size={18} className="text-emerald-400" />
                    </motion.div>
                  ) : isActive ? (
                    <motion.div
                      className="w-4 h-4 rounded-full bg-indigo-500"
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      style={{ boxShadow: '0 0 10px rgba(99,102,241,0.8)' }}
                    />
                  ) : (
                    <div className="w-3 h-3 rounded-full bg-white/10" />
                  )}
                </div>
                <span className={`text-sm ${isDone ? 'text-zinc-400 line-through' : isActive ? 'text-white font-medium' : 'text-zinc-600'}`}>
                  {s.emoji} {s.label}
                </span>
              </motion.div>
            )
          })}
        </div>

        {/* Privacy note */}
        <p className="text-center text-zinc-600 text-xs">
          {t.privacyNote}
        </p>
      </div>
    </div>
  )
}
