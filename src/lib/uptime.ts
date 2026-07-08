import type { Health } from './types'

/**
 * Uptime helpers used by the status-page style 90-day bars and the service
 * health grid. History entries are per-day availability as a percentage in the
 * range 0..100, where 100 is a clean day and lower values mean partial outage.
 */

const OK_THRESHOLD = 99.9
const WARN_THRESHOLD = 98

export function clampPercent(value: number): number {
  if (Number.isNaN(value)) {
    return 0
  }
  return Math.min(100, Math.max(0, value))
}

export function healthForUptime(dayUptime: number): Health {
  const pct = clampPercent(dayUptime)
  if (pct >= OK_THRESHOLD) {
    return 'ok'
  }
  if (pct >= WARN_THRESHOLD) {
    return 'warn'
  }
  return 'err'
}

/**
 * Average uptime across a window of days. Empty history reads as a perfect
 * record rather than a divide-by-zero.
 */
export function averageUptime(history: readonly number[]): number {
  if (history.length === 0) {
    return 100
  }
  const total = history.reduce((sum, day) => sum + clampPercent(day), 0)
  return total / history.length
}

/**
 * Total downtime in minutes implied by a window of daily uptime percentages.
 */
export function downtimeMinutes(history: readonly number[]): number {
  const minutesPerDay = 24 * 60
  return history.reduce((sum, day) => {
    const missing = 100 - clampPercent(day)
    return sum + (missing / 100) * minutesPerDay
  }, 0)
}

export interface ErrorBudget {
  targetPct: number
  allowedMinutes: number
  consumedMinutes: number
  remainingMinutes: number
  burned: number
}

/**
 * Error budget for an SLA target over the window described by `history`.
 * `burned` is the fraction of the budget already spent (0..1, capped at 1).
 */
export function errorBudget(history: readonly number[], targetPct: number): ErrorBudget {
  const minutesPerDay = 24 * 60
  const windowMinutes = history.length * minutesPerDay
  const allowedMinutes = ((100 - targetPct) / 100) * windowMinutes
  const consumedMinutes = downtimeMinutes(history)
  const remainingMinutes = Math.max(0, allowedMinutes - consumedMinutes)
  const burned = allowedMinutes === 0 ? 0 : Math.min(1, consumedMinutes / allowedMinutes)
  return { targetPct, allowedMinutes, consumedMinutes, remainingMinutes, burned }
}

/**
 * Count of days in the window that fall below the healthy threshold.
 */
export function incidentDays(history: readonly number[]): number {
  return history.filter((day) => healthForUptime(day) !== 'ok').length
}
