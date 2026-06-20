// Core history types
export interface HistoryItem {
  id: string
  url: string
  title: string
  domain: string
  visitCount: number
  typedCount: number
  lastVisitTime: number
  category: Category
  technologies: string[]
}

export type Category =
  | 'Programming'
  | 'AI'
  | 'Education'
  | 'Productivity'
  | 'News'
  | 'Shopping'
  | 'Entertainment'
  | 'Finance'
  | 'Travel'
  | 'Sports'
  | 'Music'
  | 'Gaming'
  | 'Social Media'
  | 'Community'
  | 'Health'
  | 'Science'
  | 'Other'

export type TimePeriod = '7days' | '30days' | '90days'

export interface BrowsingStats {
  totalVisits: number
  uniqueDomains: number
  topDomains: { domain: string; count: number; category: Category }[]
  topCategories: { category: Category; count: number; percentage: number }[]
  hourlyActivity: { hour: number; count: number }[]
  dailyActivity: { day: string; count: number }[]
  peakHour: number
  peakDay: string
  learningRatio: number
  entertainmentRatio: number
  productivityRatio: number
  techRatio: number
  detectedTechnologies: TechDetection[]
  period: TimePeriod
}

export interface TechDetection {
  name: string
  confidence: number
  visitCount: number
  category: 'Frontend' | 'Backend' | 'DevOps' | 'Database' | 'AI/ML' | 'Mobile' | 'Language'
  color: string
}

// AI Analysis types
export interface PersonalityType {
  type: string
  emoji: string
  description: string
  traits: string[]
  color: string
}

export interface AIAnalysis {
  personalityType: PersonalityType
  coreInterests: string[]
  currentLearning: string[]
  workStyle: string
  productivityHabits: string
  scores: BrainScores
  topTechnologies: string[]
  funObservations: string[]
  summary: string
  suggestions: string[]
  isNightOwl: boolean
  dominantTimeOfDay: 'morning' | 'afternoon' | 'evening' | 'night'
}

export interface BrainScores {
  curiosity: number
  focus: number
  nightOwl: number
  explorer: number
  knowledgeDiversity: number
  productivity: number
  learning: number
}

export interface AnalysisResult {
  stats: BrowsingStats
  analysis: AIAnalysis
  rawHistory: HistoryItem[]
  analyzedAt: number
  period: TimePeriod
}

// Settings types
export interface Settings {
  geminiApiKey: string
  model: 'gemini-2.5-flash' | 'gemini-2.5-flash-lite'
  locale?: string
  lastAnalysis?: AnalysisResult
}

// Chat types
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface ChatSession {
  messages: ChatMessage[]
  analysisContext?: AnalysisResult
}

// Wrapped card types
export type WrappedCardType =
  | 'intro'
  | 'top-interest'
  | 'top-website'
  | 'top-category'
  | 'peak-hour'
  | 'curiosity-score'
  | 'night-owl'
  | 'learning-score'
  | 'personality'
  | 'knowledge-diversity'
  | 'favorite-tech'
  | 'top-domains'
  | 'fun-fact'
  | 'ai-summary'
  | 'final'

export interface WrappedCard {
  type: WrappedCardType
  title: string
  value: string | number
  subtitle?: string
  gradient: string
  emoji?: string
  extra?: unknown
}
