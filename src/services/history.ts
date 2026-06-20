import type { HistoryItem, TimePeriod, Category, BrowsingStats, TechDetection } from '@/types'

const IGNORED_PROTOCOLS = ['chrome://', 'edge://', 'about:', 'file://', 'chrome-extension://', 'devtools://']

const CATEGORY_RULES: { pattern: RegExp; category: Category }[] = [
  // AI
  { pattern: /chatgpt|openai|anthropic|claude\.ai|gemini|bard|copilot|midjourney|stable-diffusion|huggingface|perplexity|mistral|cohere|replicate/i, category: 'AI' },
  // Programming
  { pattern: /github|gitlab|bitbucket|stackoverflow|codepen|jsfiddle|codesandbox|replit|dev\.to|medium.*programming|leetcode|hackerrank|codeforces|kaggle|npmjs|pypi|crates\.io|docker|kubernetes|vercel|netlify|railway|supabase|firebase|aws\.amazon|cloud\.google|azure|digitalocean|heroku|spring\.io|react\.dev|vuejs\.org|angular\.io|nextjs\.org|nuxt|svelte|tailwindcss|shadcn|radix-ui/i, category: 'Programming' },
  // Education
  { pattern: /coursera|udemy|udacity|edx|khanacademy|pluralsight|skillshare|linkedin.*learning|youtube.*tutorial|tutorial|learn|course|bootcamp|lecture|university|edu$/i, category: 'Education' },
  // Productivity
  { pattern: /notion|linear|trello|asana|jira|clickup|monday|airtable|basecamp|todoist|gmail|outlook|calendar|meet\.google|zoom|slack|discord|teams|figma|miro|loom/i, category: 'Productivity' },
  // Finance
  { pattern: /binance|coinbase|tradingview|robinhood|etrade|fidelity|schwab|bloomberg|marketwatch|yahoo.*finance|investing\.com|crypto|bitcoin|ethereum|nansen/i, category: 'Finance' },
  // News
  { pattern: /bbc|cnn|reuters|theguardian|nytimes|washingtonpost|techcrunch|theverge|wired|ars-technica|hackernews|ycombinator|producthunt|indiehackers/i, category: 'News' },
  // Shopping
  { pattern: /amazon|ebay|etsy|shopify|aliexpress|temu|shein|zara|h&m|ikea|walmart|target/i, category: 'Shopping' },
  // Entertainment
  { pattern: /netflix|primevideo|disneyplus|hulu|twitch|youtube(?!.*tutorial)|tiktok|instagram|twitter|x\.com|reddit(?!.*programming)/i, category: 'Entertainment' },
  // Social Media
  { pattern: /twitter|x\.com|instagram|facebook|linkedin|mastodon|threads|bluesky/i, category: 'Social Media' },
  // Community
  { pattern: /reddit|hackernews|producthunt|indiehackers|lobste\.rs/i, category: 'Community' },
  // Music
  { pattern: /spotify|soundcloud|bandcamp|last\.fm|music|youtube.*music/i, category: 'Music' },
  // Gaming
  { pattern: /steam|epic.*games|gog|itch\.io|twitch|gamespot|ign|pcgamer/i, category: 'Gaming' },
  // Travel
  { pattern: /booking|airbnb|tripadvisor|expedia|kayak|skyscanner|maps\.google|waze/i, category: 'Travel' },
  // Health
  { pattern: /webmd|healthline|mayoclinic|pubmed|medscape|fitbit|strava|myfitnesspal/i, category: 'Health' },
  // Science
  { pattern: /arxiv|nature|science|pubmed|scholar\.google|researchgate|semanticscholar/i, category: 'Science' },
]

const TECH_PATTERNS: { name: string; pattern: RegExp; category: TechDetection['category']; color: string }[] = [
  // Frontend
  { name: 'React', pattern: /react\.dev|react|reactjs/i, category: 'Frontend', color: '#61DAFB' },
  { name: 'Next.js', pattern: /nextjs\.org|next\.js|nextjs/i, category: 'Frontend', color: '#ffffff' },
  { name: 'Vue', pattern: /vuejs\.org|vue\.js|vuejs/i, category: 'Frontend', color: '#42b883' },
  { name: 'Angular', pattern: /angular\.io|angular/i, category: 'Frontend', color: '#DD0031' },
  { name: 'Svelte', pattern: /svelte\.dev|svelte/i, category: 'Frontend', color: '#FF3E00' },
  { name: 'TypeScript', pattern: /typescriptlang\.org|typescript/i, category: 'Language', color: '#3178C6' },
  { name: 'Tailwind CSS', pattern: /tailwindcss\.com|tailwind/i, category: 'Frontend', color: '#06B6D4' },
  // Backend
  { name: 'Node.js', pattern: /nodejs\.org|node\.js|express|fastify/i, category: 'Backend', color: '#339933' },
  { name: 'Python', pattern: /python\.org|python|django|flask|fastapi/i, category: 'Language', color: '#3776AB' },
  { name: 'Go', pattern: /go\.dev|golang/i, category: 'Language', color: '#00ADD8' },
  { name: 'Rust', pattern: /rust-lang\.org|rustlang|cargo/i, category: 'Language', color: '#CE422B' },
  { name: 'Java', pattern: /java|spring\.io|spring-boot|maven/i, category: 'Backend', color: '#007396' },
  { name: 'PHP', pattern: /php\.net|php|laravel/i, category: 'Backend', color: '#777BB4' },
  { name: 'C#/.NET', pattern: /dotnet|csharp|asp\.net/i, category: 'Backend', color: '#512BD4' },
  // DevOps
  { name: 'Docker', pattern: /docker\.com|docker/i, category: 'DevOps', color: '#2496ED' },
  { name: 'Kubernetes', pattern: /kubernetes\.io|k8s/i, category: 'DevOps', color: '#326CE5' },
  { name: 'AWS', pattern: /aws\.amazon\.com|amazonaws/i, category: 'DevOps', color: '#FF9900' },
  { name: 'Vercel', pattern: /vercel\.com/i, category: 'DevOps', color: '#ffffff' },
  // Database
  { name: 'PostgreSQL', pattern: /postgresql\.org|postgres|supabase/i, category: 'Database', color: '#336791' },
  { name: 'MongoDB', pattern: /mongodb\.com|mongoose/i, category: 'Database', color: '#47A248' },
  { name: 'Redis', pattern: /redis\.io|redis/i, category: 'Database', color: '#DC382D' },
  // AI/ML
  { name: 'Machine Learning', pattern: /tensorflow|pytorch|scikit-learn|huggingface|kaggle|mlops/i, category: 'AI/ML', color: '#FF6F00' },
  { name: 'LLM/AI APIs', pattern: /openai|anthropic|gemini|mistral|cohere|langchain/i, category: 'AI/ML', color: '#10A37F' },
]

function extractDomain(url: string): string {
  try {
    const u = new URL(url)
    return u.hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function categorize(url: string, title: string): Category {
  const text = `${url} ${title}`.toLowerCase()
  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(text)) return rule.category
  }
  return 'Other'
}

function detectTechnologies(url: string, title: string): string[] {
  const text = `${url} ${title}`
  return TECH_PATTERNS.filter(t => t.pattern.test(text)).map(t => t.name)
}

function isIgnored(url: string): boolean {
  return IGNORED_PROTOCOLS.some(p => url.startsWith(p))
}

export async function collectHistory(period: TimePeriod): Promise<HistoryItem[]> {
  const now = Date.now()
  const msPerDay = 24 * 60 * 60 * 1000
  const days = period === '7days' ? 7 : period === '30days' ? 30 : 90
  const startTime = now - days * msPerDay

  return new Promise((resolve) => {
    chrome.history.search(
      { text: '', startTime, maxResults: 100000 },
      (historyItems) => {
        const seen = new Set<string>()
        const items: HistoryItem[] = []

        for (const item of historyItems) {
          if (!item.url || !item.title || isIgnored(item.url) || item.title.trim() === '') continue
          if (seen.has(item.url)) continue
          seen.add(item.url)

          const domain = extractDomain(item.url)
          const category = categorize(item.url, item.title)
          const technologies = detectTechnologies(item.url, item.title)

          items.push({
            id: item.id ?? Math.random().toString(),
            url: item.url,
            title: item.title,
            domain,
            visitCount: item.visitCount ?? 1,
            typedCount: item.typedCount ?? 0,
            lastVisitTime: item.lastVisitTime ?? now,
            category,
            technologies,
          })
        }

        resolve(items)
      }
    )
  })
}

export function computeStats(items: HistoryItem[], period: TimePeriod): BrowsingStats {
  const totalVisits = items.reduce((sum, i) => sum + i.visitCount, 0)

  // Top domains
  const domainMap = new Map<string, { count: number; category: Category }>()
  for (const item of items) {
    const existing = domainMap.get(item.domain)
    if (existing) {
      existing.count += item.visitCount
    } else {
      domainMap.set(item.domain, { count: item.visitCount, category: item.category })
    }
  }
  const topDomains = [...domainMap.entries()]
    .map(([domain, { count, category }]) => ({ domain, count, category }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15)

  // Category distribution
  const catMap = new Map<Category, number>()
  for (const item of items) {
    catMap.set(item.category, (catMap.get(item.category) ?? 0) + item.visitCount)
  }
  const topCategories = [...catMap.entries()]
    .map(([category, count]) => ({ category, count, percentage: Math.round((count / totalVisits) * 100) }))
    .sort((a, b) => b.count - a.count)

  // Hourly activity
  const hourMap = new Array(24).fill(0)
  for (const item of items) {
    const hour = new Date(item.lastVisitTime).getHours()
    hourMap[hour] += item.visitCount
  }
  const hourlyActivity = hourMap.map((count, hour) => ({ hour, count }))
  const peakHour = hourMap.indexOf(Math.max(...hourMap))

  // Daily activity
  const dayMap = new Map<string, number>()
  for (const item of items) {
    const day = new Date(item.lastVisitTime).toLocaleDateString('en-US', { weekday: 'long' })
    dayMap.set(day, (dayMap.get(day) ?? 0) + item.visitCount)
  }
  const dailyActivity = [...dayMap.entries()].map(([day, count]) => ({ day, count }))
  const peakDay = [...dayMap.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Monday'

  // Ratios
  const learningCats: Category[] = ['Education', 'Programming', 'AI', 'Science']
  const entertainmentCats: Category[] = ['Entertainment', 'Gaming', 'Music', 'Social Media']
  const productivityCats: Category[] = ['Productivity', 'Finance']
  const techCats: Category[] = ['Programming', 'AI']

  const learning = learningCats.reduce((s, c) => s + (catMap.get(c) ?? 0), 0)
  const entertainment = entertainmentCats.reduce((s, c) => s + (catMap.get(c) ?? 0), 0)
  const productivity = productivityCats.reduce((s, c) => s + (catMap.get(c) ?? 0), 0)
  const tech = techCats.reduce((s, c) => s + (catMap.get(c) ?? 0), 0)

  // Technologies
  const techCount = new Map<string, number>()
  for (const item of items) {
    for (const t of item.technologies) {
      techCount.set(t, (techCount.get(t) ?? 0) + item.visitCount)
    }
  }

  const detectedTechnologies: TechDetection[] = [...techCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([name, visitCount]) => {
      const pattern = TECH_PATTERNS.find(t => t.name === name)!
      return {
        name,
        visitCount,
        confidence: Math.min(100, Math.round((visitCount / totalVisits) * 1000)),
        category: pattern?.category ?? 'Frontend',
        color: pattern?.color ?? '#6366f1',
      }
    })

  return {
    totalVisits,
    uniqueDomains: domainMap.size,
    topDomains,
    topCategories,
    hourlyActivity,
    dailyActivity,
    peakHour,
    peakDay,
    learningRatio: totalVisits > 0 ? learning / totalVisits : 0,
    entertainmentRatio: totalVisits > 0 ? entertainment / totalVisits : 0,
    productivityRatio: totalVisits > 0 ? productivity / totalVisits : 0,
    techRatio: totalVisits > 0 ? tech / totalVisits : 0,
    detectedTechnologies,
    period,
  }
}

export function compressForAI(items: HistoryItem[], stats: BrowsingStats): object {
  return {
    summary: {
      totalVisits: stats.totalVisits,
      uniqueDomains: stats.uniqueDomains,
      period: stats.period,
      peakHour: stats.peakHour,
      peakDay: stats.peakDay,
      learningRatio: Math.round(stats.learningRatio * 100),
      entertainmentRatio: Math.round(stats.entertainmentRatio * 100),
      productivityRatio: Math.round(stats.productivityRatio * 100),
      techRatio: Math.round(stats.techRatio * 100),
    },
    topDomains: stats.topDomains.slice(0, 20),
    topCategories: stats.topCategories.slice(0, 10),
    technologies: stats.detectedTechnologies.map(t => ({ name: t.name, visits: t.visitCount })),
    hourlyPattern: stats.hourlyActivity.map(h => h.count),
    topTitles: items
      .sort((a, b) => b.visitCount - a.visitCount)
      .slice(0, 30)
      .map(i => ({ title: i.title, domain: i.domain, visits: i.visitCount })),
  }
}
