import { healthForUptime } from '../lib/uptime'

interface UptimeBarProps {
  history: number[]
  days?: number
}

/**
 * Status-page style bar: one square per day, colored by that day's uptime.
 * Shows the most recent `days` entries so cards stay compact.
 */
export function UptimeBar({ history, days = 90 }: UptimeBarProps) {
  const window = history.slice(-days)
  return (
    <div className="uptime-bar" aria-hidden="true">
      {window.map((day, index) => {
        const health = healthForUptime(day)
        const tone = health === 'ok' ? undefined : health
        return <i key={index} className={tone} title={`${day.toFixed(2)}%`} />
      })}
    </div>
  )
}
