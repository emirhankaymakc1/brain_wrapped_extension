import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { BrowsingStats, AnalysisResult, WrappedCard } from '@/types'
import type { Translations } from '@/i18n'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatHour(hour: number): string {
  if (hour === 0) return '12 AM'
  if (hour < 12) return `${hour} AM`
  if (hour === 12) return '12 PM'
  return `${hour - 12} PM`
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return n.toString()
}

export function formatPeriod(period: string, t: Translations): string {
  if (period === '7days') return t.last7Days
  if (period === '30days') return t.last30Days
  return t.last90Days
}

export function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  return `${minutes}m ago`
}

export function buildWrappedCards(result: AnalysisResult, t: Translations): WrappedCard[] {
  const { stats, analysis } = result

  const cards: WrappedCard[] = [
    {
      type: 'intro',
      title: t.yourBrainWrapped,
      value: formatPeriod(stats.period, t),
      subtitle: t.introSub,
      gradient: 'from-indigo-600 via-purple-600 to-pink-600',
      emoji: '🧠',
    },
    {
      type: 'top-interest',
      title: t.topInterestLabel,
      value: analysis.coreInterests[0] ?? 'Technology',
      subtitle: t.topInterestSub,
      gradient: 'from-violet-600 to-indigo-600',
      emoji: '⭐',
    },
    {
      type: 'top-website',
      title: t.topWebsiteLabel,
      value: stats.topDomains[0]?.domain ?? 'unknown',
      subtitle: `${stats.topDomains[0]?.count ?? 0} ${t.visits.toLowerCase()}`,
      gradient: 'from-blue-600 to-cyan-500',
      emoji: '🌐',
    },
    {
      type: 'top-category',
      title: t.topCategorySub,
      value: stats.topCategories[0]?.category ?? 'Other',
      subtitle: `${stats.topCategories[0]?.percentage ?? 0}% ${t.topCategorySub}`,
      gradient: 'from-emerald-600 to-teal-500',
      emoji: '📁',
    },
    {
      type: 'peak-hour',
      title: t.peakHour,
      value: formatHour(stats.peakHour),
      subtitle: t.peakHourSub,
      gradient: 'from-amber-500 to-orange-600',
      emoji: '⏰',
    },
    {
      type: 'curiosity-score',
      title: t.curiosity,
      value: analysis.scores.curiosity,
      subtitle: analysis.scores.curiosity > 70 ? t.curiosityHigh : t.curiosityLow,
      gradient: 'from-fuchsia-600 to-pink-600',
      emoji: '🔍',
    },
    {
      type: 'night-owl',
      title: analysis.isNightOwl ? t.nightOwlTitle : t.earlyBirdTitle,
      value: analysis.scores.nightOwl,
      subtitle: analysis.isNightOwl ? t.nightOwlSub : t.earlyBirdSub,
      gradient: 'from-slate-700 to-indigo-700',
      emoji: analysis.isNightOwl ? '🦉' : '🌅',
    },
    {
      type: 'learning-score',
      title: t.learning,
      value: analysis.scores.learning,
      subtitle: `${Math.round(stats.learningRatio * 100)}% ${t.learningSub}`,
      gradient: 'from-green-600 to-emerald-500',
      emoji: '📚',
    },
    {
      type: 'personality',
      title: t.yourPersonality,
      value: analysis.personalityType.type,
      subtitle: analysis.personalityType.description,
      gradient: 'from-rose-600 to-pink-600',
      emoji: analysis.personalityType.emoji,
    },
    {
      type: 'knowledge-diversity',
      title: t.knowledgeDiversitySub,
      value: analysis.scores.knowledgeDiversity,
      subtitle: t.knowledgeDiversitySub,
      gradient: 'from-cyan-600 to-blue-600',
      emoji: '🌍',
    },
    {
      type: 'favorite-tech',
      title: t.favTechSub,
      value: analysis.topTechnologies[0] ?? stats.detectedTechnologies[0]?.name ?? 'JavaScript',
      subtitle: t.favTechSub,
      gradient: 'from-yellow-600 to-amber-500',
      emoji: '⚡',
    },
    {
      type: 'fun-fact',
      title: t.funObservations,
      value: analysis.funObservations[0] ?? '—',
      subtitle: t.funObsSub,
      gradient: 'from-purple-600 to-fuchsia-600',
      emoji: '🎯',
    },
    {
      type: 'ai-summary',
      title: t.aiSummaryTitle,
      value: analysis.summary.slice(0, 200) + '...',
      subtitle: '',
      gradient: 'from-indigo-700 via-purple-700 to-pink-700',
      emoji: '🤖',
    },
    {
      type: 'final',
      title: t.finalTitle,
      value: analysis.personalityType.type,
      subtitle: t.finalSub,
      gradient: 'from-indigo-600 via-purple-600 to-pink-600',
      emoji: '🧠',
      extra: {
        totalVisits: stats.totalVisits,
        uniqueDomains: stats.uniqueDomains,
        topInterest: analysis.coreInterests[0],
        curiosityScore: analysis.scores.curiosity,
      },
    },
  ]

  return cards
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    Programming: '#6366f1',
    AI: '#8b5cf6',
    Education: '#10b981',
    Productivity: '#3b82f6',
    News: '#ef4444',
    Shopping: '#f59e0b',
    Entertainment: '#ec4899',
    Finance: '#14b8a6',
    Travel: '#06b6d4',
    Sports: '#22c55e',
    Music: '#a855f7',
    Gaming: '#f97316',
    'Social Media': '#e879f9',
    Community: '#84cc16',
    Health: '#f43f5e',
    Science: '#0ea5e9',
    Other: '#6b7280',
  }
  return colors[category] ?? '#6b7280'
}

export function buildContextSummary(result: AnalysisResult): string {
  const { stats, analysis } = result
  return JSON.stringify({
    period: stats.period,
    totalVisits: stats.totalVisits,
    uniqueDomains: stats.uniqueDomains,
    topDomains: stats.topDomains.slice(0, 10),
    topCategories: stats.topCategories.slice(0, 8),
    detectedTechnologies: stats.detectedTechnologies.slice(0, 10).map(t => t.name),
    peakHour: stats.peakHour,
    peakDay: stats.peakDay,
    personality: analysis.personalityType.type,
    coreInterests: analysis.coreInterests,
    currentLearning: analysis.currentLearning,
    scores: analysis.scores,
    isNightOwl: analysis.isNightOwl,
    learningRatio: Math.round(stats.learningRatio * 100),
    entertainmentRatio: Math.round(stats.entertainmentRatio * 100),
  }, null, 2)
}
