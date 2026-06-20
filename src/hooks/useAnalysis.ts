import { useState, useCallback } from 'react'
import type { AnalysisResult, TimePeriod } from '@/types'
import { collectHistory, computeStats, compressForAI } from '@/services/history'
import { analyzeHistory } from '@/services/gemini'
import { storage } from '@/storage'
import { getT, type Locale } from '@/i18n'

export type AnalysisStep =
  | 'idle'
  | 'collecting'
  | 'cleaning'
  | 'detecting'
  | 'analyzing'
  | 'contacting'
  | 'generating'
  | 'creating'
  | 'done'
  | 'error'

function getStepLabels(locale: Locale): Record<AnalysisStep, string> {
  const t = getT(locale)
  return {
    idle: '',
    collecting: t.stepCollecting,
    cleaning: t.stepCleaning,
    detecting: t.stepDetecting,
    analyzing: t.stepAnalyzing,
    contacting: t.stepContacting,
    generating: t.stepGenerating,
    creating: t.stepCreating,
    done: t.stepDone,
    error: t.stepError,
  }
}

export function useAnalysis(locale: Locale = 'en') {
  const [step, setStep] = useState<AnalysisStep>('idle')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const stepLabels = getStepLabels(locale)
  const stepLabel = stepLabels[step]
  const isLoading = !['idle', 'done', 'error'].includes(step)

  const run = useCallback(async (period: TimePeriod) => {
    setError(null)
    setStep('collecting')
    setProgress(10)

    try {
      const apiKey = await storage.getApiKey()
      if (!apiKey) throw new Error('No API key configured. Please go to Settings.')

      const model = await storage.getModel()
      const t = getT(locale)

      // Collect
      const items = await collectHistory(period)
      if (items.length === 0) throw new Error('No browsing history found for this period.')

      setStep('cleaning')
      setProgress(25)
      await delay(400)

      setStep('detecting')
      setProgress(40)
      const stats = computeStats(items, period)
      await delay(400)

      setStep('analyzing')
      setProgress(55)
      const compressed = compressForAI(items, stats)
      await delay(300)

      setStep('contacting')
      setProgress(70)
      const analysis = await analyzeHistory(apiKey, model, compressed, t.promptLanguage, (s) => {
        if (s.includes('Generating')) {
          setStep('generating')
          setProgress(85)
        }
      })

      setStep('creating')
      setProgress(95)
      await delay(600)

      const analysisResult: AnalysisResult = {
        stats,
        analysis,
        rawHistory: items.slice(0, 500),
        analyzedAt: Date.now(),
        period,
      }

      await storage.saveAnalysis(analysisResult)
      setResult(analysisResult)
      setStep('done')
      setProgress(100)

      return analysisResult
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(msg)
      setStep('error')
      setProgress(0)
      return null
    }
  }, [locale])

  const reset = useCallback(() => {
    setStep('idle')
    setProgress(0)
    setError(null)
    setResult(null)
  }, [])

  return { step, stepLabel, progress, error, result, isLoading, run, reset }
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
