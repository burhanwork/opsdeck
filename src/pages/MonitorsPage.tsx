import { Fragment, useState } from 'react'
import { Badge } from '../components/Badge'
import { StatusDot } from '../components/StatusDot'
import { UptimeBar } from '../components/UptimeBar'
import { MetricTile } from '../components/MetricTile'
import { formatLatency, formatPercent, formatRelative } from '../lib/format'
import { averageUptime } from '../lib/uptime'
import type { Monitor, MonitorState } from '../lib/types'
import { useNow } from '../lib/live'
import { useOps, useOpsDispatch } from '../store/OpsProvider'
import { CreateMonitorModal } from './CreateMonitorModal'

const STATE_TONE: Record<MonitorState, 'ok' | 'err' | 'neutral'> = {
  up: 'ok',
  down: 'err',
  paused: 'neutral',
}

function intervalLabel(sec: number): string {
  return sec < 60 ? `${sec}s` : `${sec / 60}m`
}

export function MonitorsPage() {
  const state = useOps()
  const dispatch = useOpsDispatch()
  const now = useNow()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(state.monitors[0]?.id ?? null)

  const up = state.monitors.filter((m) => m.state === 'up').length
  const down = state.monitors.filter((m) => m.state === 'down').length
  const avg = averageUptime(state.monitors.map((m) => averageUptime(m.history)))

  const create = (monitor: Monitor) => {
    dispatch({ type: 'addMonitor', monitor })
    setExpanded(monitor.id)
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Monitors</h1>
          <p>{state.monitors.length} checks · synthetic uptime monitoring</p>
        </div>
        <button type="button" className="btn primary" onClick={() => setOpen(true)}>
          + New monitor
        </button>
      </div>

      <div className="tiles">
        <MetricTile label="Up" value={String(up)} detail="passing checks" tone="ok" />
        <MetricTile label="Down" value={String(down)} detail="failing now" tone={down ? 'err' : 'ok'} />
        <MetricTile label="Paused" value={String(state.monitors.length - up - down)} detail="not checking" />
        <MetricTile label="Avg uptime" value={formatPercent(avg)} detail="90-day mean" tone="cyan" />
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Monitor</th>
              <th>Type</th>
              <th>Target</th>
              <th>Interval</th>
              <th className="num">Response</th>
              <th className="num">Uptime</th>
              <th>Last check</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {state.monitors.map((monitor) => {
              const uptime = averageUptime(monitor.history)
              const isOpen = expanded === monitor.id
              return (
                <Fragment key={monitor.id}>
                  <tr onClick={() => setExpanded(isOpen ? null : monitor.id)} style={{ cursor: 'pointer' }}>
                    <td>
                      <div className="row gap-8">
                        <StatusDot status={monitor.state} pulse={monitor.state === 'down'} />
                        <b>{monitor.name}</b>
                      </div>
                    </td>
                    <td>
                      <Badge tone="neutral">{monitor.type.toUpperCase()}</Badge>
                    </td>
                    <td className="mono muted" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {monitor.target}
                    </td>
                    <td className="muted">{intervalLabel(monitor.intervalSec)}</td>
                    <td className="num mono">{monitor.state === 'down' ? '—' : formatLatency(monitor.responseMs)}</td>
                    <td className="num mono">{formatPercent(uptime)}</td>
                    <td className="muted">
                      {monitor.state === 'paused' ? 'Paused' : formatRelative(monitor.lastCheckAt, now)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn sm ghost"
                        onClick={(e) => {
                          e.stopPropagation()
                          dispatch({ type: 'toggleMonitor', id: monitor.id })
                        }}
                      >
                        {monitor.state === 'paused' ? 'Resume' : 'Pause'}
                      </button>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={8} style={{ background: 'var(--bg-2)' }}>
                        <div className="spread" style={{ marginBottom: 8 }}>
                          <span className="section-title" style={{ margin: 0 }}>
                            90-day uptime
                          </span>
                          <Badge tone={STATE_TONE[monitor.state]}>{monitor.state.toUpperCase()}</Badge>
                        </div>
                        <UptimeBar history={monitor.history} />
                        <div className="uptime-legend">
                          <span>90 days ago</span>
                          <span>{formatPercent(uptime)} uptime</span>
                          <span>Today</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>

      {open && <CreateMonitorModal onClose={() => setOpen(false)} onCreate={create} />}
    </div>
  )
}
