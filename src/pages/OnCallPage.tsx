import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Badge } from '../components/Badge'
import { Modal } from '../components/Modal'
import { DAY_LABELS } from '../lib/seed'
import type { ShiftBlock, ShiftLayer } from '../lib/types'
import { useOps, useOpsDispatch } from '../store/OpsProvider'
import { findPerson } from '../store/selectors'

const LAYERS: { key: ShiftLayer; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
]

export function OnCallPage() {
  const state = useOps()
  const dispatch = useOpsDispatch()
  const [editing, setEditing] = useState<ShiftBlock | null>(null)

  const todayIndex = 2
  const primaryToday = state.shifts.find((s) => s.layer === 'primary' && s.dayIndex === todayIndex)
  const secondaryToday = state.shifts.find((s) => s.layer === 'secondary' && s.dayIndex === todayIndex)
  const primaryPerson = primaryToday && findPerson(state.people, primaryToday.personId)
  const secondaryPerson = secondaryToday && findPerson(state.people, secondaryToday.personId)

  const cellFor = (layer: ShiftLayer, dayIndex: number) =>
    state.shifts.find((s) => s.layer === layer && s.dayIndex === dayIndex)

  const applyOverride = (personId: string) => {
    if (editing) {
      dispatch({ type: 'setShiftPerson', shiftId: editing.id, personId })
    }
    setEditing(null)
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>On-call</h1>
          <p>Platform team · weekly rotation · 2 escalation layers</p>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card card-pad">
          <div className="spread" style={{ marginBottom: 12 }}>
            <span className="section-title" style={{ margin: 0 }}>
              On-call now
            </span>
            <Badge tone="info">Wed</Badge>
          </div>
          <div className="responder">
            <Avatar initials={primaryPerson?.avatar ?? '??'} large />
            <div>
              <b style={{ color: 'var(--white)', display: 'block' }}>{primaryPerson?.name}</b>
              <span className="muted" style={{ fontSize: 12 }}>
                Primary · until 21:00
              </span>
            </div>
            <Badge tone="info">Primary</Badge>
          </div>
          <div className="responder">
            <Avatar initials={secondaryPerson?.avatar ?? '??'} large />
            <div>
              <b style={{ color: 'var(--white)', display: 'block' }}>{secondaryPerson?.name}</b>
              <span className="muted" style={{ fontSize: 12 }}>
                Secondary · escalation backup
              </span>
            </div>
            <Badge tone="neutral">Backup</Badge>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <b>Escalation policy</b>
            <span className="sub">4 steps</span>
          </div>
          <div className="card-pad" style={{ paddingTop: 4 }}>
            {state.escalation.map((step, index) => (
              <div className="esc-step" key={step.id}>
                <span className="num">{index + 1}</span>
                <div className="txt">
                  <b>{step.target}</b>
                  <span>{step.after}</span>
                </div>
                <span className="via">{step.via}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="spread" style={{ marginBottom: 14 }}>
          <span className="section-title" style={{ margin: 0 }}>
            Rotation schedule
          </span>
          <span className="muted" style={{ fontSize: 12 }}>
            Click a shift to override
          </span>
        </div>
        <div className="sched">
          <div className="sched-grid">
            <div />
            {DAY_LABELS.map((day, i) => (
              <div key={day} className="head" style={i === todayIndex ? { color: 'var(--cyan)' } : undefined}>
                {day}
              </div>
            ))}

            {LAYERS.map((layer) => (
              <Row key={layer.key} label={layer.label}>
                {DAY_LABELS.map((_, dayIndex) => {
                  const shift = cellFor(layer.key, dayIndex)
                  const person = shift && findPerson(state.people, shift.personId)
                  return (
                    <button
                      key={dayIndex}
                      type="button"
                      className={`shift-cell ${layer.key}`}
                      onClick={() => shift && setEditing(shift)}
                    >
                      <span className="nm">{person?.name.split(' ')[0]}</span>
                      <span className="hrs">
                        {shift?.startHour}:00–{shift?.endHour}:00
                      </span>
                    </button>
                  )
                })}
              </Row>
            ))}
          </div>
        </div>
      </div>

      {editing && (
        <Modal title="Override shift" onClose={() => setEditing(null)}>
          <p className="muted" style={{ marginBottom: 14, fontSize: 13 }}>
            Assign a different responder to this {editing.layer} shift.
          </p>
          <div className="stack" style={{ gap: 6 }}>
            {state.people.map((person) => (
              <button
                key={person.id}
                type="button"
                className="responder"
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--r-md)',
                  padding: '10px 12px',
                  background: person.id === editing.personId ? 'var(--panel-2)' : 'transparent',
                }}
                onClick={() => applyOverride(person.id)}
              >
                <Avatar initials={person.avatar} />
                <b style={{ color: 'var(--white)' }}>{person.name}</b>
                {person.id === editing.personId && (
                  <span style={{ marginLeft: 'auto', color: 'var(--cyan)' }}>Current</span>
                )}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <div className="layer-label">{label}</div>
      {children}
    </>
  )
}
