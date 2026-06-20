import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Download, Share2, X, Copy, Check, Linkedin } from 'lucide-react'
import { toPng, toBlob } from 'html-to-image'
import type { AnalysisResult, WrappedCard } from '@/types'
import { buildWrappedCards, formatNumber } from '@/utils'
import { ScoreRing } from '@/components/ui'
import type { Translations } from '@/i18n'

interface WrappedPageProps {
  result: AnalysisResult
  onClose: () => void
  t: Translations
}

export function WrappedPage({ result, onClose, t }: WrappedPageProps) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [direction, setDirection] = useState(1)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [exporting, setExporting] = useState(false)
  const cards = buildWrappedCards(result, t)
  const current = cards[currentIdx]
  const cardRef = useRef<HTMLDivElement>(null)

  function next() {
    if (currentIdx < cards.length - 1) {
      setDirection(1)
      setCurrentIdx(i => i + 1)
    }
  }

  function prev() {
    if (currentIdx > 0) {
      setDirection(-1)
      setCurrentIdx(i => i - 1)
    }
  }

  async function exportCard() {
    if (!cardRef.current) return
    const dataUrl = await toPng(cardRef.current, { quality: 0.95, pixelRatio: 2 })
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `brain-wrapped-${current.type}.png`
    a.click()
  }

  async function copyImageToClipboard() {
    if (!cardRef.current) return
    setExporting(true)
    try {
      const blob = await toBlob(cardRef.current, { quality: 0.95, pixelRatio: 2 })
      if (blob) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ])
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch (err) {
      console.error('Copy failed', err)
    } finally {
      setExporting(false)
    }
  }

  function shareToLinkedIn() {
    const text = encodeURIComponent(
      `My Brain Wrapped: ${result.analysis.personalityType.emoji} ${result.analysis.personalityType.type} — Curiosity Score: ${result.analysis.scores.curiosity}/100. Generated with Browser History Intelligence AI.`
    )
    const url = `https://www.linkedin.com/feed/?shareActive=true&text=${text}`
    chrome.tabs?.create ? chrome.tabs.create({ url }) : window.open(url, '_blank')
    setShareOpen(false)
  }

  function shareToTwitter() {
    const text = encodeURIComponent(
      `My Brain Wrapped: ${result.analysis.personalityType.emoji} ${result.analysis.personalityType.type} — Curiosity Score: ${result.analysis.scores.curiosity}/100 🧠`
    )
    const url = `https://twitter.com/intent/tweet?text=${text}`
    chrome.tabs?.create ? chrome.tabs.create({ url }) : window.open(url, '_blank')
    setShareOpen(false)
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 absolute top-0 left-0 right-0 z-20">
        <button onClick={onClose} className="w-8 h-8 glass rounded-full flex items-center justify-center text-white/60 hover:text-white">
          <X size={16} />
        </button>
        <div className="flex gap-1">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => { setDirection(i > currentIdx ? 1 : -1); setCurrentIdx(i) }}
              className="h-1 rounded-full transition-all"
              style={{
                width: i === currentIdx ? 20 : 6,
                background: i === currentIdx ? 'white' : 'rgba(255,255,255,0.25)',
              }}
            />
          ))}
        </div>
        <div className="relative flex items-center gap-1.5">
          <button onClick={exportCard} className="w-8 h-8 glass rounded-full flex items-center justify-center text-white/60 hover:text-white">
            <Download size={14} />
          </button>
          <button
            onClick={() => setShareOpen(v => !v)}
            className="w-8 h-8 glass rounded-full flex items-center justify-center text-white/60 hover:text-white"
          >
            <Share2 size={14} />
          </button>

          {/* Share dropdown */}
          <AnimatePresence>
            {shareOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                className="absolute top-10 right-0 glass-strong rounded-xl p-1.5 w-48 z-30 shadow-2xl"
              >
                <button
                  onClick={shareToLinkedIn}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-white hover:bg-white/10 transition-colors"
                >
                  <Linkedin size={15} className="text-[#0A66C2]" />
                  {t.shareLinkedIn}
                </button>
                <button
                  onClick={shareToTwitter}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-white hover:bg-white/10 transition-colors"
                >
                  <XLogo />
                  {t.shareTwitter}
                </button>
                <button
                  onClick={copyImageToClipboard}
                  disabled={exporting}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-white hover:bg-white/10 transition-colors disabled:opacity-50"
                >
                  {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                  {copied ? t.copied : t.copyImage}
                </button>
                <button
                  onClick={() => { exportCard(); setShareOpen(false) }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-white hover:bg-white/10 transition-colors"
                >
                  <Download size={15} />
                  {t.download}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 relative overflow-hidden" ref={cardRef}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.type}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d > 0 ? '-100%' : '100%', opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute inset-0"
          >
            <WrappedSlide card={current} result={result} t={t} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav buttons */}
      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex justify-between px-3 pointer-events-none">
        <button
          onClick={prev}
          className="w-10 h-10 glass rounded-full flex items-center justify-center pointer-events-auto text-white/50 hover:text-white disabled:opacity-0 transition-all"
          disabled={currentIdx === 0}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={next}
          className="w-10 h-10 glass rounded-full flex items-center justify-center pointer-events-auto text-white/50 hover:text-white disabled:opacity-0 transition-all"
          disabled={currentIdx === cards.length - 1}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Tap zones */}
      <div className="absolute inset-0 flex pointer-events-none" style={{ zIndex: shareOpen ? -1 : 5 }}>
        <div className="flex-1 pointer-events-auto" onClick={prev} />
        <div className="flex-1 pointer-events-auto" onClick={next} />
      </div>
    </div>
  )
}

function XLogo() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

// Picks a font-size step based on text length so long content always fits the slide.
// sizes is ordered from largest (shortest text) to smallest (longest text).
function fitFontSize(text: string, sizes: { max: number; class: string }[]): string {
  for (const s of sizes) {
    if (text.length <= s.max) return s.class
  }
  return sizes[sizes.length - 1].class
}

function AutoFitHeading({ text, className = '' }: { text: string; className?: string }) {
  const sizeClass = fitFontSize(text, [
    { max: 20, class: 'text-4xl' },
    { max: 40, class: 'text-3xl' },
    { max: 70, class: 'text-2xl' },
    { max: 110, class: 'text-xl' },
    { max: 160, class: 'text-lg' },
    { max: 99999, class: 'text-base' },
  ])
  return <h2 className={`font-black text-white leading-tight ${sizeClass} ${className}`}>{text}</h2>
}

function AutoFitBody({ text, className = '' }: { text: string; className?: string }) {
  const sizeClass = fitFontSize(text, [
    { max: 80, class: 'text-base' },
    { max: 160, class: 'text-[15px]' },
    { max: 260, class: 'text-sm' },
    { max: 380, class: 'text-[13px]' },
    { max: 99999, class: 'text-xs' },
  ])
  return <p className={`text-white/90 leading-relaxed ${sizeClass} ${className}`}>{text}</p>
}

function WrappedSlide({ card, result, t }: { card: WrappedCard; result: AnalysisResult; t: Translations }) {
  const isScore = ['curiosity-score', 'night-owl', 'learning-score', 'knowledge-diversity'].includes(card.type)
  const scoreVal = typeof card.value === 'number' ? card.value : 0

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br ${card.gradient} relative overflow-hidden`}
    >
      {/* Background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-black/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center space-y-6 max-w-sm w-full">
        {card.type === 'intro' && <IntroSlide card={card} result={result} t={t} />}
        {card.type === 'final' && <FinalSlide card={card} result={result} t={t} />}
        {card.type === 'ai-summary' && <SummarySlide card={card} />}
        {card.type === 'top-domains' && <DomainsSlide result={result} />}
        {isScore && <ScoreSlide card={card} score={scoreVal} />}
        {!['intro', 'final', 'ai-summary', 'top-domains'].includes(card.type) && !isScore && (
          <DefaultSlide card={card} />
        )}
      </div>
    </div>
  )
}

function IntroSlide({ card, result, t }: { card: WrappedCard; result: AnalysisResult; t: Translations }) {
  return (
    <div className="space-y-6">
      <motion.div
        className="text-7xl"
        animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        {card.emoji}
      </motion.div>
      <div>
        <p className="text-white/60 text-sm uppercase tracking-widest">{card.value}</p>
        <h1 className="text-4xl font-black text-white mt-2 leading-tight">{card.title}</h1>
        <p className="text-white/70 mt-3">{card.subtitle}</p>
      </div>
      <div className="glass-strong rounded-2xl p-4">
        <p className="text-white/80 text-sm">
          <span className="text-white font-bold text-xl">{formatNumber(result.stats.totalVisits)}</span> {t.visitsAcross}{' '}
          <span className="text-white font-bold">{result.stats.uniqueDomains}</span> {t.sites}
        </p>
      </div>
    </div>
  )
}

function DefaultSlide({ card }: { card: WrappedCard }) {
  const valueText = String(card.value)
  return (
    <div className="space-y-5">
      <motion.div
        className="text-6xl"
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
      >
        {card.emoji}
      </motion.div>
      <div>
        <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{card.title}</p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <AutoFitHeading text={valueText} />
        </motion.div>
        {card.subtitle && (
          <motion.p
            className="text-white/60 mt-3 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {card.subtitle}
          </motion.p>
        )}
      </div>
    </div>
  )
}

function ScoreSlide({ card, score }: { card: WrappedCard; score: number }) {
  return (
    <div className="space-y-6">
      <p className="text-white/60 text-xs uppercase tracking-widest">{card.title}</p>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.1 }}
      >
        <ScoreRing score={score} size={140} strokeWidth={10} color="rgba(255,255,255,0.9)" />
      </motion.div>
      <div>
        <motion.h2
          className="text-5xl font-black text-white"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          {score}/100
        </motion.h2>
        <p className="text-white/60 mt-2 text-sm">{card.subtitle}</p>
      </div>
      <div className="text-4xl">{card.emoji}</div>
    </div>
  )
}

function SummarySlide({ card }: { card: WrappedCard }) {
  const text = String(card.value)
  return (
    <div className="space-y-5">
      <div className="text-5xl">🤖</div>
      <p className="text-white/60 text-xs uppercase tracking-widest">{card.title}</p>
      <div className="glass-strong rounded-2xl p-5 text-left max-h-[60vh] overflow-y-auto">
        <AutoFitBody text={text} />
      </div>
    </div>
  )
}

function DomainsSlide({ result }: { result: AnalysisResult }) {
  const top5 = result.stats.topDomains.slice(0, 5)
  return (
    <div className="space-y-5 w-full">
      <div className="text-5xl">🌐</div>
      <p className="text-white/60 text-xs uppercase tracking-widest">Top Domains</p>
      <div className="space-y-2 w-full">
        {top5.map(({ domain, count }, i) => (
          <motion.div
            key={domain}
            className="glass-strong rounded-xl px-4 py-3 flex items-center justify-between"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="flex items-center gap-3">
              <span className="text-white/30 text-xs w-4">{i + 1}</span>
              <span className="text-white text-sm font-medium">{domain}</span>
            </div>
            <span className="text-white/50 text-xs">{formatNumber(count)}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function FinalSlide({ card, result, t }: { card: WrappedCard; result: AnalysisResult; t: Translations }) {
  const extra = card.extra as Record<string, unknown>
  return (
    <div className="space-y-6">
      <motion.div
        className="text-7xl"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        🧠
      </motion.div>
      <div>
        <p className="text-white/60 text-xs uppercase tracking-widest">{t.yourBrain}</p>
        <h1 className="text-4xl font-black text-white leading-tight">{t.finalTitle}</h1>
        <p className="text-white/60 text-2xl font-bold mt-1">2026</p>
      </div>
      <div className="grid grid-cols-2 gap-2 w-full">
        {[
          { label: t.yourPersonality, value: String(card.value) },
          { label: t.curiosity, value: `${extra?.curiosityScore ?? 0}/100` },
          { label: t.topInterestStat, value: String(extra?.topInterest ?? '') },
          { label: t.totalVisitsStat, value: formatNumber(result.stats.totalVisits) },
        ].map(({ label, value }) => (
          <div key={label} className="glass-strong rounded-xl p-3 text-left">
            <p className="text-white/40 text-xs">{label}</p>
            <p className="text-white font-bold text-sm mt-0.5 truncate">{value}</p>
          </div>
        ))}
      </div>
      <p className="text-white/40 text-xs">{t.builtWith}</p>
    </div>
  )
}
