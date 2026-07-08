import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { BarGraph } from '../components/BarGraph'
import { IncidentStateBadge, SeverityBadge } from '../components/Badge'
import { StatusDot } from '../components/StatusDot'
import { formatClock, formatDuration, formatPercent, formatLatency, formatRelative } from '../lib/format'
import { canAdvance, nextState, stateLabel, stateRank } from '../lib/incidentMachine'
import type { IncidentState } from '../lib/types'
import { useNow } from '../lib/live'
import { useOps, useOpsDispatch } from '../store/OpsProvider'
import { findPerson, incidentById, serviceById } from '../store/selectors'

const STAGES: IncidentState[] = ['detected', 'acknowledged', 'mitigated', 'resolved']
const ACTOR = 'Sana Malik'

export function IncidentDetailPage() {
  const { id } = useParams()
  const state = useOps()
  const dispatch = useOpsDispatch()
  const now = useNow()
  const incident = id ? incidentById(state.incidents, id) : undefined

  const [note, setNote] = useState('')
  const [postmortem, setPostmortem] = useState(incident?.postmortem ?? '')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setPostmortem(incident?.postmortem ?? '')
  }, [incident?.id, incident?.postmortem])

  if (!incident) {
    return (
      <div className="empty" style={{ paddingTop: 60 }}>
        <div className="ic">⚑</div>
        <b>Incident not found</b>
        <Link to="/incidents" className="btn primary" style={{ marginTop: 14 }}>
          Back to incidents
        </Link>
      </div>
    )
  }

  const upcoming = nextState(incident.state)
  const currentRank = stateRank(incident.state)

  const advance = () => {
    dispatch({ type: 'advanceIncident', id: incident.id, actor: ACTOR, at: Date.now() })
  }
  const addNote = () => {
    const trimmed = note.trim()
    if (!trimmed) {
      return
    }
    dispatch({ type: 'addIncidentNote', id: incident.id, actor: ACTOR, at: Date.now(), message: trimmed })
    setNote('')
  }
  const savePostmortem = () => {
    dispatch({ type: 'setPostmortem', id: incident.id, text: postmortem })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1600)
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="row gap-8" style={{ marginBottom: 6 }}>
            <Link to="/incidents" className="btn sm ghost">
              ← Incidents
            </Link>
            <span className="mono muted">{incident.id}</span>
            <SeverityBadge severity={incident.severity} />
            <IncidentStateBadge state={incident.state} />
          </div>
          <h1 style={{ maxWidth: 720, lineHeight: 1.3 }}>{incident.title}</h1>
          <p>
            Opened {formatClock(incident.openedAt)} · {formatDuration(incident.openedAt, now)} ago ·
            updated {formatRelative(incident.updatedAt, now)}
          </p>
        </div>
        <button type="button" className="btn primary" onClick={advance} disabled={!canAdvance(incident.state)}>
          {upcoming ? `Mark ${stateLabel(upcoming)}` : 'Resolved'}
        </button>
      </div>

      <div className="stage-track">
        {STAGES.map((stage, index) => {
          const rank = index
          const cls = rank < currentRank ? 'done' : rank === currentRank ? 'done current' : ''
          return (
            <div key={stage} className={`stg ${cls}`}>
              {stateLabel(stage)}
            </div>
          )
        })}
      </div>

      <div className="tiles" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="tile">
          <div className="k">Error rate</div>
          <div className="v err">{formatPercent(incident.errorRate)}</div>
          <div className="d">peak during incident</div>
        </div>
        <div className="tile">
          <div className="k">p95 latency</div>
          <div className="v warn">{formatLatency(incident.latencyMs)}</div>
          <div className="d">on impacted services</div>
        </div>
        <div className="tile">
          <div className="k">Error budget burn</div>
          <div className="v cyan">{incident.errorBurn}×</div>
          <div className="d">vs. normal rate</div>
        </div>
      </div>

      <div className="detail-grid" style={{ marginTop: 20 }}>
        <div className="stack" style={{ gap: 20 }}>
          <div className="card card-pad">
            <BarGraph values={incident.graph} spikeFrom={50} label="5xx per minute" />
          </div>

          <div className="card">
            <div className="card-head">
              <b>Timeline</b>
              <span className="sub">{incident.timeline.length} events</span>
            </div>
            <div className="card-pad">
              <div className="row gap-8" style={{ marginBottom: 16 }}>
                <input
                  className="input"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addNote()}
                  placeholder="Add a timeline note…"
                />
                <button type="button" className="btn" onClick={addNote}>
                  Add
                </button>
              </div>
              <div className="timeline">
                {incident.timeline.map((event) => (
                  <div className="tl-item" key={event.id}>
                    <div className="marker">
                      <span className={`knob${event.state === 'note' ? ' note' : ''}`} />
                      <span className="line" />
                    </div>
                    <div className="body">
                      <span className="time">{formatClock(event.at)}</span>
                      <div>
                        <b>{event.state === 'note' ? 'Note' : stateLabel(event.state)}</b>
                        <span className="who">{event.actor}</span>
                      </div>
                      <p>{event.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <b>Postmortem notes</b>
              <span className="sub">{saved ? 'Saved ✓' : 'Draft'}</span>
            </div>
            <div className="card-pad">
              <textarea
                className="textarea"
                value={postmortem}
                onChange={(e) => setPostmortem(e.target.value)}
                placeholder="Summary, root cause, contributing factors, and follow-up actions…"
                style={{ minHeight: 140 }}
              />
              <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
                <button
                  type="button"
                  className="btn primary"
                  onClick={savePostmortem}
                  disabled={postmortem === incident.postmortem}
                >
                  Save postmortem
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="stack" style={{ gap: 20 }}>
          <div className="card">
            <div className="card-head">
              <b>Impacted services</b>
            </div>
            <div className="card-pad stack" style={{ gap: 4 }}>
              {incident.impactedServiceIds.map((sid) => {
                const service = serviceById(state.services, sid)
                return (
                  <div className="responder" key={sid}>
                    <StatusDot status={service?.health ?? 'warn'} />
                    <b className="mono" style={{ color: 'var(--white)' }}>
                      {service?.name ?? sid}
                    </b>
                    <span className="muted" style={{ marginLeft: 'auto', fontSize: 12 }}>
                      {service ? formatPercent(service.uptime90) : '—'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <b>Responders</b>
            </div>
            <div className="card-pad stack" style={{ gap: 4 }}>
              {incident.responders.map((rid) => {
                const person = findPerson(state.people, rid)
                return (
                  <div className="responder" key={rid}>
                    <Avatar initials={person?.avatar ?? '??'} />
                    <div>
                      <b style={{ color: 'var(--white)', fontSize: 13, display: 'block' }}>
                        {person?.name ?? rid}
                      </b>
                      <span className="muted" style={{ fontSize: 11 }}>
                        @{person?.handle ?? rid}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
