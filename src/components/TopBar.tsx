import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEnv, useOps } from '../store/OpsProvider'
import { worstHealth } from '../store/selectors'
import { StatusDot } from './StatusDot'

const RANGES = ['Last 1h', 'Last 6h', 'Last 24h', 'Last 7d', 'Last 30d']

const STATUS_TEXT: Record<string, string> = {
  ok: 'All systems operational',
  warn: 'Degraded performance',
  err: 'Active outage',
}

interface TopBarProps {
  range: string
  onRange: (range: string) => void
}

export function TopBar({ range, onRange }: TopBarProps) {
  const { env, setEnv } = useEnv()
  const state = useOps()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const health = worstHealth(state.services)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/incidents?q=${encodeURIComponent(trimmed)}` : '/incidents')
  }

  return (
    <header className="topbar">
      <form className="search" onSubmit={submit}>
        <span aria-hidden="true">⌕</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search incidents, services, monitors…"
          aria-label="Search"
        />
        <kbd>/</kbd>
      </form>

      <div className="grow" />

      <div className="pill">
        <StatusDot status={health} pulse={health !== 'ok'} />
        {STATUS_TEXT[health]}
      </div>

      <div className="range-picker">
        <span aria-hidden="true">◷</span>
        <select value={range} onChange={(e) => onRange(e.target.value)} aria-label="Time range">
          {RANGES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="seg" role="tablist" aria-label="Environment">
        <button
          type="button"
          className={env === 'prod' ? 'on prod' : ''}
          onClick={() => setEnv('prod')}
        >
          prod
        </button>
        <button
          type="button"
          className={env === 'staging' ? 'on' : ''}
          onClick={() => setEnv('staging')}
        >
          staging
        </button>
      </div>
    </header>
  )
}
