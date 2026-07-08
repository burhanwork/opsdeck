import { formatLatency, formatPercent, formatThroughput } from '../lib/format'
import type { Service } from '../lib/types'
import { Sparkline } from './Sparkline'
import { StatusDot } from './StatusDot'

interface ServiceCardProps {
  service: Service
}

function errorTone(rate: number): string {
  if (rate >= 2) {
    return 'err'
  }
  if (rate >= 0.5) {
    return 'warn'
  }
  return ''
}

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <div className="svc-card">
      <div className="top">
        <StatusDot status={service.health} pulse={service.health === 'err'} />
        <b className="mono">{service.name}</b>
        <span className="tier">{service.tier}</span>
      </div>

      <div className="stats">
        <div className="s">
          <span>p95</span>
          <b>{formatLatency(service.latencyMs)}</b>
        </div>
        <div className="s">
          <span>errors</span>
          <b className={errorTone(service.errorRate)}>{formatPercent(service.errorRate, 2)}</b>
        </div>
        <div className="s">
          <span>rps</span>
          <b>{formatThroughput(service.throughput)}</b>
        </div>
        <div className="s" style={{ flex: 1, maxWidth: 90 }}>
          <span>trend</span>
          <Sparkline values={service.spark} tone={service.health} />
        </div>
      </div>

      <div className="foot">
        <span>{service.version}</span>
        <span>·</span>
        <span>{service.owner}</span>
        <span style={{ marginLeft: 'auto' }}>{formatPercent(service.uptime90)} · 90d</span>
      </div>
    </div>
  )
}
