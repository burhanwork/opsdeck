const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function formatLatency(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2)}s`
  }
  return `${Math.round(ms)}ms`
}

export function formatPercent(value: number, digits = 2): string {
  return `${value.toFixed(digits)}%`
}

export function formatThroughput(rps: number): string {
  if (rps >= 1000) {
    return `${(rps / 1000).toFixed(1)}k`
  }
  return `${Math.round(rps)}`
}

export function formatClock(at: number): string {
  const d = new Date(at)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export function formatRelative(at: number, now: number): string {
  const delta = Math.max(0, now - at)
  if (delta < MINUTE) {
    return `${Math.round(delta / 1000)}s ago`
  }
  if (delta < HOUR) {
    return `${Math.round(delta / MINUTE)}m ago`
  }
  if (delta < DAY) {
    return `${Math.round(delta / HOUR)}h ago`
  }
  return `${Math.round(delta / DAY)}d ago`
}

export function formatDuration(from: number, to: number): string {
  const delta = Math.max(0, to - from)
  const mins = Math.round(delta / MINUTE)
  if (mins < 60) {
    return `${mins}m`
  }
  const hours = Math.floor(mins / 60)
  const rest = mins % 60
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

export function formatDayLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
