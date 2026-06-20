import { motion } from 'framer-motion'
import { cn } from '@/utils'

// ── Score Ring ────────────────────────────────────────────────────────────────
interface ScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
  color?: string
  label?: string
  className?: string
}

export function ScoreRing({
  score,
  size = 80,
  strokeWidth = 6,
  color = '#6366f1',
  label,
  className,
}: ScoreRingProps) {
  const radius = (size - strokeWidth * 2) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (score / 100) * circumference

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
            style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className="text-white font-bold"
            style={{ fontSize: size * 0.22 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {score}
          </motion.span>
        </div>
      </div>
      {label && <span className="text-zinc-400 text-xs text-center">{label}</span>}
    </div>
  )
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
interface ProgressBarProps {
  value: number
  max?: number
  color?: string
  className?: string
  height?: number
  animated?: boolean
}

export function ProgressBar({
  value,
  max = 100,
  color = '#6366f1',
  className,
  height = 6,
  animated = true,
}: ProgressBarProps) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div
      className={cn('w-full rounded-full overflow-hidden', className)}
      style={{ height, background: 'rgba(255,255,255,0.06)' }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: color, boxShadow: `0 0 8px ${color}60` }}
        initial={animated ? { width: 0 } : { width: `${pct}%` }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  )
}

// ── Skeleton Card ─────────────────────────────────────────────────────────────
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <div className="shimmer-loading h-4 w-1/3 rounded-lg" />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="shimmer-loading h-3 rounded-lg"
          style={{ width: `${70 + Math.random() * 25}%` }}
        />
      ))}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────────────
interface BadgeProps {
  children: React.ReactNode
  color?: string
  className?: string
}

export function Badge({ children, color = '#6366f1', className }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', className)}
      style={{
        background: `${color}20`,
        color,
        border: `1px solid ${color}40`,
      }}
    >
      {children}
    </span>
  )
}

// ── Stat Block ────────────────────────────────────────────────────────────────
interface StatBlockProps {
  label: string
  value: string | number
  sub?: string
  icon?: React.ReactNode
  color?: string
}

export function StatBlock({ label, value, sub, icon, color = '#6366f1' }: StatBlockProps) {
  return (
    <motion.div
      className="glass rounded-xl p-4 flex flex-col gap-1"
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400 }}
    >
      <div className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wider">
        {icon && <span style={{ color }}>{icon}</span>}
        {label}
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-zinc-500 text-xs">{sub}</div>}
    </motion.div>
  )
}

// ── Loading Spinner ───────────────────────────────────────────────────────────
export function Spinner({ size = 20, color = '#6366f1' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="animate-spin"
    >
      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

// ── Glass Card ────────────────────────────────────────────────────────────────
interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
  delay?: number
}

export function GlassCard({ children, className, hover, onClick, delay: d = 0 }: GlassCardProps) {
  return (
    <motion.div
      className={cn('glass rounded-2xl', hover && 'cursor-pointer hover:bg-white/[0.06] transition-colors', className)}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: d }}
      whileHover={hover ? { scale: 1.01 } : undefined}
      onClick={onClick}
    >
      {children}
    </motion.div>
  )
}
