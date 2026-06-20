import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Brain, Zap, Moon, Compass, BookOpen, Target, BarChart3,
  Globe, Clock, TrendingUp, Sparkles, ChevronRight
} from 'lucide-react'
import type { AnalysisResult } from '@/types'
import { ScoreRing, ProgressBar, Badge, GlassCard, StatBlock } from '@/components/ui'
import { ChatPanel } from '@/components/chat/ChatPanel'
import { formatHour, formatNumber, getCategoryColor, formatPeriod } from '@/utils'
import type { Translations, Locale } from '@/i18n'

interface ResultsPageProps {
  result: AnalysisResult
  onWrapped: () => void
  t: Translations
  locale?: Locale
}

const SCORE_CONFIG = [
  { key: 'curiosity', icon: <Compass size={14} />, color: '#8b5cf6' },
  { key: 'focus', icon: <Target size={14} />, color: '#3b82f6' },
  { key: 'nightOwl', icon: <Moon size={14} />, color: '#6366f1' },
  { key: 'explorer', icon: <Globe size={14} />, color: '#06b6d4' },
  { key: 'knowledgeDiversity', icon: <Brain size={14} />, color: '#a855f7' },
  { key: 'productivity', icon: <Zap size={14} />, color: '#10b981' },
  { key: 'learning', icon: <BookOpen size={14} />, color: '#f59e0b' },
] as const

export function ResultsPage({ result, onWrapped, t }: ResultsPageProps) {
  const [tab, setTab] = useState<'overview' | 'tech' | 'chat'>('overview')
  const { stats, analysis } = result

  const personalityColors: Record<string, string> = {
    'The Builder': '#6366f1',
    'The Explorer': '#06b6d4',
    'The Researcher': '#8b5cf6',
    'The Hacker': '#10b981',
    'The Creator': '#ec4899',
    'The Analyst': '#3b82f6',
    'The Night Owl': '#6366f1',
    'The Lifelong Learner': '#f59e0b',
    'The Minimalist': '#6b7280',
    'The Strategist': '#ef4444',
  }
  const pColor = personalityColors[analysis.personalityType.type] ?? '#6366f1'

  const periodLabel = stats.period === '7days' ? t.last7Days : stats.period === '30days' ? t.last30Days : t.last90Days

  const scoreLabels: Record<string, string> = {
    curiosity: t.curiosity,
    focus: 'Focus',
    nightOwl: 'Night Owl',
    explorer: 'Explorer',
    knowledgeDiversity: 'Diversity',
    productivity: 'Productivity',
    learning: t.learning,
  }

  return (
    <div className="min-h-screen bg-surface-900 text-white">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-transparent" />
        <div className="relative px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{analysis.personalityType.emoji}</span>
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider"
                  style={{ background: `${pColor}25`, color: pColor }}
                >
                  {analysis.personalityType.type}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white">{t.brainReport}</h1>
              <p className="text-zinc-500 text-sm mt-1">
                {formatNumber(stats.totalVisits)} {t.visits.toLowerCase()} · {stats.uniqueDomains} · {periodLabel}
              </p>
            </div>
            <motion.button
              onClick={onWrapped}
              className="btn-primary text-sm flex items-center gap-1.5"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Sparkles size={14} />
              {t.wrapped}
            </motion.button>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-1 mt-6 p-1 glass rounded-xl w-fit">
            {(['overview', 'tech', 'chat'] as const).map(tabKey => (
              <button
                key={tabKey}
                onClick={() => setTab(tabKey)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                  tab === tabKey ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tabKey === 'chat' ? t.chat : tabKey === 'tech' ? t.tech : t.overview}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-5 max-w-3xl mx-auto">
        {tab === 'overview' && <OverviewTab result={result} pColor={pColor} t={t} scoreLabels={scoreLabels} />}
        {tab === 'tech' && <TechTab result={result} t={t} />}
        {tab === 'chat' && <ChatPanel result={result} t={t} />}
      </div>
    </div>
  )
}

function OverviewTab({ result, pColor, t, scoreLabels }: { result: AnalysisResult; pColor: string; t: Translations; scoreLabels: Record<string, string> }) {
  const { stats, analysis } = result
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const SUMMARY_PREVIEW_LEN = 180
  const summaryIsLong = analysis.summary.length > SUMMARY_PREVIEW_LEN
  const displayedSummary = summaryExpanded || !summaryIsLong
    ? analysis.summary
    : analysis.summary.slice(0, SUMMARY_PREVIEW_LEN).trimEnd()

  return (
    <div className="space-y-5">
      {/* Score rings */}
      <GlassCard className="p-5" delay={0.05}>
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <BarChart3 size={14} /> {t.brainScores}
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {SCORE_CONFIG.slice(0, 4).map(({ key, color }) => (
            <ScoreRing
              key={key}
              score={analysis.scores[key]}
              size={72}
              color={color}
              label={scoreLabels[key]}
            />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4">
          {SCORE_CONFIG.slice(4).map(({ key, color }) => (
            <ScoreRing
              key={key}
              score={analysis.scores[key]}
              size={72}
              color={color}
              label={scoreLabels[key]}
            />
          ))}
        </div>
      </GlassCard>

      {/* Personality */}
      <GlassCard className="p-5" delay={0.1}>
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: `${pColor}20`, border: `1px solid ${pColor}40` }}
          >
            {analysis.personalityType.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-semibold">{analysis.personalityType.type}</h3>
            <p className="text-zinc-400 text-sm mt-1 leading-relaxed">{analysis.personalityType.description}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {analysis.personalityType.traits.map(tr => (
                <Badge key={tr} color={pColor}>{tr}</Badge>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatBlock
          label={t.peakHour}
          value={formatHour(stats.peakHour)}
          sub={t.mostActiveTime}
          icon={<Clock size={12} />}
          color="#f59e0b"
        />
        <StatBlock
          label={t.peakDay}
          value={stats.peakDay.slice(0, 3)}
          sub={t.mostActiveDay}
          icon={<TrendingUp size={12} />}
          color="#10b981"
        />
        <StatBlock
          label={t.learning}
          value={`${Math.round(stats.learningRatio * 100)}%`}
          sub={t.ofBrowsingTime}
          icon={<BookOpen size={12} />}
          color="#8b5cf6"
        />
        <StatBlock
          label={t.uniqueSites}
          value={formatNumber(stats.uniqueDomains)}
          sub={t.uniqueSites}
          icon={<Globe size={12} />}
          color="#06b6d4"
        />
      </div>

      {/* Categories */}
      <GlassCard className="p-5" delay={0.2}>
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">{t.categoryBreakdown}</h3>
        <div className="space-y-3">
          {stats.topCategories.slice(0, 7).map(({ category, percentage }) => (
            <div key={category} className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-300">{category}</span>
                <span className="text-zinc-500">{percentage}%</span>
              </div>
              <ProgressBar value={percentage} color={getCategoryColor(category)} />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Top Domains */}
      <GlassCard className="p-5" delay={0.25}>
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">{t.topSites}</h3>
        <div className="space-y-2">
          {stats.topDomains.slice(0, 8).map(({ domain, count, category }, i) => (
            <motion.div
              key={domain}
              className="flex items-center gap-3 py-2 border-b border-white/4 last:border-0"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <span className="text-zinc-600 text-xs w-4 text-right">{i + 1}</span>
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: getCategoryColor(category) }}
              />
              <span className="text-zinc-200 text-sm flex-1 truncate font-mono">{domain}</span>
              <span className="text-zinc-500 text-xs">{formatNumber(count)}</span>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* Hourly heatmap */}
      <GlassCard className="p-5" delay={0.3}>
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Clock size={14} /> {t.activityByHour}
        </h3>
        <HourlyChart hourly={stats.hourlyActivity} peak={stats.peakHour} />
      </GlassCard>

      {/* AI Summary with read more */}
      <GlassCard className="p-5" delay={0.35}>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={14} className="text-indigo-400" />
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">{t.aiProfile}</h3>
        </div>
        <p className="text-zinc-300 text-sm leading-relaxed">
          {displayedSummary}
          {summaryIsLong && !summaryExpanded && (
            <>
              {'... '}
              <button
                onClick={() => setSummaryExpanded(true)}
                className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors inline-flex items-center gap-0.5"
              >
                {t.readMore}
              </button>
            </>
          )}
        </p>
        {summaryIsLong && summaryExpanded && (
          <button
            onClick={() => setSummaryExpanded(false)}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors mt-2"
          >
            {t.readLess}
          </button>
        )}
        {analysis.suggestions.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">{t.suggestions}</p>
            {analysis.suggestions.map((s, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-zinc-400">
                <ChevronRight size={14} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                {s}
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Fun observations */}
      {analysis.funObservations?.length > 0 && (
        <GlassCard className="p-5" delay={0.4}>
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">{t.funObservations}</h3>
          <div className="space-y-3">
            {analysis.funObservations.map((obs, i) => (
              <div key={i} className="flex items-start gap-3 text-sm text-zinc-300">
                <span className="text-indigo-400 font-bold text-base leading-none mt-0.5">{i + 1}.</span>
                {obs}
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}

function TechTab({ result, t }: { result: AnalysisResult; t: Translations }) {
  const { stats, analysis } = result
  if (stats.detectedTechnologies.length === 0) {
    return (
      <div className="text-center py-16 text-zinc-500">
        <Zap size={32} className="mx-auto mb-3 opacity-30" />
        <p>No specific technologies detected in this period.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {analysis.topTechnologies.length > 0 && (
        <GlassCard className="p-5" delay={0.05}>
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">{t.favTechSub}</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.topTechnologies.map(tech => (
              <Badge key={tech} color="#6366f1">⚡ {tech}</Badge>
            ))}
          </div>
        </GlassCard>
      )}

      <GlassCard className="p-5" delay={0.1}>
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">{t.tech}</h3>
        <div className="space-y-3">
          {stats.detectedTechnologies.map((tech, i) => (
            <motion.div
              key={tech.name}
              className="space-y-1.5"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: tech.color }} />
                  <span className="text-zinc-200 text-sm font-medium">{tech.name}</span>
                  <span className="text-xs text-zinc-600">{tech.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500">{tech.visitCount} {t.visits.toLowerCase()}</span>
                  <span className="text-xs font-mono" style={{ color: tech.color }}>{tech.confidence}%</span>
                </div>
              </div>
              <ProgressBar value={tech.confidence} color={tech.color} height={4} />
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}

function HourlyChart({ hourly, peak }: { hourly: { hour: number; count: number }[]; peak: number }) {
  const max = Math.max(...hourly.map(h => h.count), 1)
  return (
    <div className="flex items-end gap-0.5 h-16">
      {hourly.map(({ hour, count }) => {
        const height = Math.max(4, (count / max) * 100)
        const isPeak = hour === peak
        return (
          <motion.div
            key={hour}
            className="flex-1 rounded-sm relative group"
            style={{
              height: `${height}%`,
              background: isPeak
                ? 'linear-gradient(to top, #6366f1, #818cf8)'
                : 'rgba(99,102,241,0.2)',
              boxShadow: isPeak ? '0 0 8px rgba(99,102,241,0.5)' : 'none',
            }}
            initial={{ height: 0 }}
            animate={{ height: `${height}%` }}
            transition={{ delay: hour * 0.02, duration: 0.4 }}
            title={`${formatHour(hour)}: ${count} visits`}
          />
        )
      })}
    </div>
  )
}
