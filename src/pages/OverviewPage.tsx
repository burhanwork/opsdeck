import { Link } from 'react-router-dom'
import { MetricTile } from '../components/MetricTile'
import { ServiceCard } from '../components/ServiceCard'
import { SeverityBadge, IncidentStateBadge } from '../components/Badge'
import { formatLatency, formatPercent, formatRelative } from '../lib/format'
import { useLiveServices, useNow } from '../lib/live'
import { useEnv, useOps } from '../store/OpsProvider'
import { countHealth, fleetUptime, openIncidents, sortIncidentsByRecency, worstHealth } from '../store/selectors'

const BANNER: Record<string, { className: string; orb: string; text: string }> = {
  ok: { className: '', orb: '✓', text: 'All systems operational' },
  warn: { className: 'partial', orb: '▲', text: 'Partial degradation detected' },
  err: { className: 'degraded', orb: '✕', text: 'Active outage in progress' },
}

interface OverviewPageProps {
  range: string
}

export function OverviewPage({ range }: OverviewPageProps) {
  const state = useOps()
  const { env } = useEnv()
  const now = useNow()
  const services = useLiveServices(state.services, env)

  const health = worstHealth(services)
  const counts = countHealth(services)
  const uptime = fleetUptime(services)
  const open = sortIncidentsByRecency(openIncidents(state))
  const avgLatency =
    services.reduce((sum, s) => sum + s.latencyMs, 0) / Math.max(1, services.length)
  const banner = BANNER[health]

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Overview</h1>
          <p>
            {env} · us-east · {range.toLowerCase()}
          </p>
        </div>
        <Link to="/incidents" className="btn sm">
          View incidents
        </Link>
      </div>

      <div className={`uptime-banner ${banner.className}`}>
        <div className="orb">{banner.orb}</div>
        <div className="txt">
          <b>{banner.text}</b>
          <span>
            {counts.ok} healthy · {counts.warn} degraded · {counts.err} down · updated{' '}
            {formatRelative(now - 4000, now)}
          </span>
        </div>
        <div className="big">
          <b>{formatPercent(uptime)}</b>
          <span>90-day uptime</span>
        </div>
      </div>

      <div className="tiles">
        <MetricTile
          label="Services up"
          value={`${counts.ok}/${counts.total}`}
          detail={`${counts.warn + counts.err} need attention`}
          tone={counts.err ? 'err' : counts.warn ? 'warn' : 'ok'}
        />
        <MetricTile
          label="Open incidents"
          value={String(open.length)}
          detail={open.length ? 'Responders engaged' : 'None active'}
          tone={open.length ? 'warn' : 'ok'}
        />
        <MetricTile
          label="Avg p95 latency"
          value={formatLatency(avgLatency)}
          detail="across the fleet"
          tone="cyan"
        />
        <MetricTile
          label="Fleet uptime"
          value={formatPercent(uptime)}
          detail="rolling 90 days"
          tone="cyan"
        />
      </div>

      {open.length > 0 && (
        <>
          <div className="section-title">Active incidents</div>
          <div className="incident-strip" style={{ marginBottom: 24 }}>
            {open.map((incident) => (
              <Link
                key={incident.id}
                to={`/incidents/${incident.id}`}
                className="card card-pad mini"
              >
                <div className="spread" style={{ marginBottom: 8 }}>
                  <span className="mono muted" style={{ fontSize: 12 }}>
                    {incident.id}
                  </span>
                  <SeverityBadge severity={incident.severity} />
                </div>
                <b style={{ color: 'var(--white)', fontSize: 13, display: 'block', lineHeight: 1.4 }}>
                  {incident.title}
                </b>
                <div className="spread" style={{ marginTop: 10 }}>
                  <IncidentStateBadge state={incident.state} />
                  <span className="muted" style={{ fontSize: 11 }}>
                    {formatRelative(incident.updatedAt, now)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="section-title">Service health · {services.length} services</div>
      <div className="svc-grid">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  )
}
