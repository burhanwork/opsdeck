import type { Health } from '../lib/types'

interface SparklineProps {
  values: number[]
  tone?: Health
}

export function Sparkline({ values, tone = 'ok' }: SparklineProps) {
  const max = Math.max(...values, 1)
  const lastIndex = values.length - 1
  return (
    <div className={`spark ${tone}`} aria-hidden="true">
      {values.map((value, index) => (
        <i
          key={index}
          className={index === lastIndex ? 'hi' : undefined}
          style={{ height: `${Math.round((value / max) * 100)}%` }}
        />
      ))}
    </div>
  )
}
