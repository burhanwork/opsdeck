import type { Incident, IncidentState, TimelineEvent } from './types'

/**
 * The incident lifecycle only moves forward: detected → acknowledged →
 * mitigated → resolved. Each transition appends a timeline event and is
 * immutable — callers get a fresh incident back.
 */

const ORDER: IncidentState[] = ['detected', 'acknowledged', 'mitigated', 'resolved']

const LABELS: Record<IncidentState, string> = {
  detected: 'Detected',
  acknowledged: 'Acknowledged',
  mitigated: 'Mitigated',
  resolved: 'Resolved',
}

export function stateRank(state: IncidentState): number {
  return ORDER.indexOf(state)
}

export function nextState(state: IncidentState): IncidentState | null {
  const index = ORDER.indexOf(state)
  if (index < 0 || index >= ORDER.length - 1) {
    return null
  }
  return ORDER[index + 1]
}

export function canAdvance(state: IncidentState): boolean {
  return nextState(state) !== null
}

/**
 * Whether moving from `from` to `to` is a legal forward step of at least one
 * stage. Backward moves and same-state moves are rejected.
 */
export function canTransition(from: IncidentState, to: IncidentState): boolean {
  return stateRank(to) > stateRank(from)
}

export function stateLabel(state: IncidentState): string {
  return LABELS[state]
}

interface AdvanceOptions {
  at: number
  actor: string
  message?: string
}

function makeEventId(incidentId: string, at: number, state: string): string {
  return `${incidentId}-${state}-${at}`
}

/**
 * Advance an incident to a specific state, appending a timeline event. Throws
 * on an illegal (non-forward) transition so bugs surface loudly rather than
 * silently corrupting the timeline.
 */
export function transitionTo(
  incident: Incident,
  to: IncidentState,
  options: AdvanceOptions,
): Incident {
  if (!canTransition(incident.state, to)) {
    throw new Error(`Illegal incident transition ${incident.state} → ${to}`)
  }
  const event: TimelineEvent = {
    id: makeEventId(incident.id, options.at, to),
    at: options.at,
    state: to,
    actor: options.actor,
    message: options.message ?? defaultMessage(to),
  }
  return {
    ...incident,
    state: to,
    updatedAt: options.at,
    timeline: [event, ...incident.timeline],
  }
}

/**
 * Move the incident to the next stage in the lifecycle. Returns the incident
 * unchanged when it is already resolved.
 */
export function advance(incident: Incident, options: AdvanceOptions): Incident {
  const to = nextState(incident.state)
  if (!to) {
    return incident
  }
  return transitionTo(incident, to, options)
}

export function addNote(incident: Incident, options: AdvanceOptions): Incident {
  const message = options.message?.trim()
  if (!message) {
    return incident
  }
  const event: TimelineEvent = {
    id: makeEventId(incident.id, options.at, 'note'),
    at: options.at,
    state: 'note',
    actor: options.actor,
    message,
  }
  return {
    ...incident,
    updatedAt: options.at,
    timeline: [event, ...incident.timeline],
  }
}

function defaultMessage(state: IncidentState): string {
  switch (state) {
    case 'acknowledged':
      return 'Acknowledged and investigating'
    case 'mitigated':
      return 'Mitigation applied, monitoring recovery'
    case 'resolved':
      return 'Service fully recovered, incident closed'
    default:
      return 'Automatically detected by OpsDeck'
  }
}

export function isOpen(incident: Incident): boolean {
  return incident.state !== 'resolved'
}
