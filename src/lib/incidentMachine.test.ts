import { describe, expect, test } from 'vitest'
import {
  addNote,
  advance,
  canAdvance,
  canTransition,
  isOpen,
  nextState,
  stateLabel,
  transitionTo,
} from './incidentMachine'
import type { Incident } from './types'

function makeIncident(overrides: Partial<Incident> = {}): Incident {
  return {
    id: 'INC-1',
    title: 'Test incident',
    severity: 'SEV-2',
    state: 'detected',
    openedAt: 1000,
    updatedAt: 1000,
    impactedServiceIds: ['api-gateway'],
    responders: ['sana'],
    errorRate: 3,
    latencyMs: 400,
    errorBurn: 8,
    graph: [1, 2, 3],
    timeline: [{ id: 'INC-1-detected', at: 1000, state: 'detected', actor: 'OpsDeck', message: 'Detected' }],
    postmortem: '',
    ...overrides,
  }
}

describe('nextState', () => {
  test('walks the lifecycle forward', () => {
    expect(nextState('detected')).toBe('acknowledged')
    expect(nextState('acknowledged')).toBe('mitigated')
    expect(nextState('mitigated')).toBe('resolved')
  })

  test('resolved is terminal', () => {
    expect(nextState('resolved')).toBeNull()
    expect(canAdvance('resolved')).toBe(false)
  })
})

describe('canTransition', () => {
  test('only allows forward moves', () => {
    expect(canTransition('detected', 'mitigated')).toBe(true)
    expect(canTransition('mitigated', 'acknowledged')).toBe(false)
    expect(canTransition('acknowledged', 'acknowledged')).toBe(false)
  })
})

describe('advance', () => {
  test('moves to the next state and prepends a timeline event', () => {
    const incident = makeIncident()
    const next = advance(incident, { at: 2000, actor: 'Sana Malik' })

    expect(next.state).toBe('acknowledged')
    expect(next.updatedAt).toBe(2000)
    expect(next.timeline).toHaveLength(2)
    expect(next.timeline[0].state).toBe('acknowledged')
    expect(next.timeline[0].actor).toBe('Sana Malik')
  })

  test('does not mutate the original incident', () => {
    const incident = makeIncident()
    advance(incident, { at: 2000, actor: 'Sana Malik' })
    expect(incident.state).toBe('detected')
    expect(incident.timeline).toHaveLength(1)
  })

  test('is a no-op once resolved', () => {
    const incident = makeIncident({ state: 'resolved' })
    const next = advance(incident, { at: 5000, actor: 'Sana Malik' })
    expect(next).toBe(incident)
  })

  test('drives the full lifecycle in order', () => {
    let incident = makeIncident()
    const states: string[] = [incident.state]
    for (let i = 0; i < 5; i++) {
      incident = advance(incident, { at: 2000 + i, actor: 'Sana Malik' })
      states.push(incident.state)
    }
    expect(states).toEqual([
      'detected',
      'acknowledged',
      'mitigated',
      'resolved',
      'resolved',
      'resolved',
    ])
  })
})

describe('transitionTo', () => {
  test('throws on an illegal backward transition', () => {
    const incident = makeIncident({ state: 'mitigated' })
    expect(() => transitionTo(incident, 'detected', { at: 3000, actor: 'Sana' })).toThrow()
  })

  test('can skip stages forward', () => {
    const incident = makeIncident()
    const resolved = transitionTo(incident, 'resolved', { at: 4000, actor: 'Sana', message: 'Closed' })
    expect(resolved.state).toBe('resolved')
    expect(resolved.timeline[0].message).toBe('Closed')
  })
})

describe('addNote', () => {
  test('prepends a note without changing state', () => {
    const incident = makeIncident({ state: 'acknowledged' })
    const next = addNote(incident, { at: 3000, actor: 'Omar', message: 'Checking pool metrics' })
    expect(next.state).toBe('acknowledged')
    expect(next.timeline[0].state).toBe('note')
    expect(next.timeline[0].message).toBe('Checking pool metrics')
  })

  test('ignores an empty note', () => {
    const incident = makeIncident()
    const next = addNote(incident, { at: 3000, actor: 'Omar', message: '   ' })
    expect(next).toBe(incident)
  })
})

describe('isOpen / stateLabel', () => {
  test('open until resolved', () => {
    expect(isOpen(makeIncident({ state: 'detected' }))).toBe(true)
    expect(isOpen(makeIncident({ state: 'resolved' }))).toBe(false)
  })

  test('labels are human readable', () => {
    expect(stateLabel('acknowledged')).toBe('Acknowledged')
    expect(stateLabel('resolved')).toBe('Resolved')
  })
})
