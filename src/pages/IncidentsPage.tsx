import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { IncidentStateBadge, SeverityBadge } from '../components/Badge'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { formatRelative } from '../lib/format'
import { isOpen } from '../lib/incidentMachine'
import type { Severity } from '../lib/types'
import { useNow } from '../lib/live'
import { useOps } from '../store/OpsProvider'
import { findPerson, sortIncidentsByRecency } from '../store/selectors'

type SevFilter = Severity | 'all'
type StatusFilter = 'all' | 'open' | 'resolved'

const SEVERITIES: SevFilter[] = ['all', 'SEV-1', 'SEV-2', 'SEV-3']
const STATUSES: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'resolved', label: 'Resolved' },
]

export function IncidentsPage() {
  const state = useOps()
  const now = useNow()
  const [params] = useSearchParams()
  const query = params.get('q')?.toLowerCase() ?? ''
  const [sev, setSev] = useState<SevFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')

  const incidents = useMemo(() => {
    return sortIncidentsByRecency(state.incidents).filter((incident) => {
      if (sev !== 'all' && incident.severity !== sev) {
        return false
      }
      if (status === 'open' && !isOpen(incident)) {
        return false
      }
      if (status === 'resolved' && isOpen(incident)) {
        return false
      }
      if (query && !`${incident.id} ${incident.title}`.toLowerCase().includes(query)) {
        return false
      }
      return true
    })
  }, [state.incidents, sev, status, query])

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Incidents</h1>
          <p>{state.incidents.filter(isOpen).length} open · full incident history</p>
        </div>
      </div>

      <div className="toolbar">
        <div className="chips">
          {SEVERITIES.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip${sev === s ? ' on' : ''}`}
              onClick={() => setSev(s)}
            >
              {s === 'all' ? 'All severities' : s}
            </button>
          ))}
        </div>
        <div className="chips" style={{ marginLeft: 'auto' }}>
          {STATUSES.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`chip${status === s.key ? ' on' : ''}`}
              onClick={() => setStatus(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {query && (
        <p className="muted" style={{ marginBottom: 12, fontSize: 12 }}>
          Filtering by “{query}”
        </p>
      )}

      <div className="card">
        {incidents.length === 0 ? (
          <EmptyState icon="🔍" title="No incidents match" hint="Try clearing the filters." />
        ) : (
          incidents.map((incident) => (
              <Link key={incident.id} to={`/incidents/${incident.id}`} className="inc-row">
                <span className="id mono">{incident.id}</span>
                <div className="title">
                  <b>{incident.title}</b>
                  <span>
                    {incident.impactedServiceIds.join(', ')} · opened{' '}
                    {formatRelative(incident.openedAt, now)}
                  </span>
                </div>
                <div className="meta">
                  <div className="avatar-stack">
                    {incident.responders.map((rid) => {
                      const person = findPerson(state.people, rid)
                      return <Avatar key={rid} initials={person?.avatar ?? '??'} />
                    })}
                  </div>
                  <SeverityBadge severity={incident.severity} />
                  <IncidentStateBadge state={incident.state} />
                </div>
              </Link>
            ))
        )}
      </div>
    </div>
  )
}
