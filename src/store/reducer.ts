import { advance, addNote } from '../lib/incidentMachine'
import { createSeedState } from '../lib/seed'
import type { Incident, Monitor, OpsState } from '../lib/types'
import type { OpsAction } from './actions'

function mapById<T extends { id: string }>(items: T[], id: string, update: (item: T) => T): T[] {
  return items.map((item) => (item.id === id ? update(item) : item))
}

function toggleMonitorState(monitor: Monitor): Monitor {
  const state = monitor.state === 'paused' ? 'up' : 'paused'
  return { ...monitor, state }
}

function withPostmortem(incident: Incident, text: string): Incident {
  return { ...incident, postmortem: text }
}

export function opsReducer(state: OpsState, action: OpsAction): OpsState {
  switch (action.type) {
    case 'advanceIncident':
      return {
        ...state,
        incidents: mapById(state.incidents, action.id, (incident) =>
          advance(incident, { at: action.at, actor: action.actor }),
        ),
      }

    case 'addIncidentNote':
      return {
        ...state,
        incidents: mapById(state.incidents, action.id, (incident) =>
          addNote(incident, { at: action.at, actor: action.actor, message: action.message }),
        ),
      }

    case 'setPostmortem':
      return {
        ...state,
        incidents: mapById(state.incidents, action.id, (incident) =>
          withPostmortem(incident, action.text),
        ),
      }

    case 'addMonitor':
      return { ...state, monitors: [action.monitor, ...state.monitors] }

    case 'toggleMonitor':
      return {
        ...state,
        monitors: mapById(state.monitors, action.id, toggleMonitorState),
      }

    case 'toggleAlertRule':
      return {
        ...state,
        alertRules: mapById(state.alertRules, action.id, (rule) => ({
          ...rule,
          enabled: !rule.enabled,
        })),
      }

    case 'toggleChannel':
      return {
        ...state,
        channels: mapById(state.channels, action.id, (channel) => ({
          ...channel,
          active: !channel.active,
        })),
      }

    case 'toggleIntegration':
      return {
        ...state,
        integrations: mapById(state.integrations, action.id, (integration) => ({
          ...integration,
          connected: !integration.connected,
        })),
      }

    case 'setShiftPerson':
      return {
        ...state,
        shifts: mapById(state.shifts, action.shiftId, (shift) => ({
          ...shift,
          personId: action.personId,
        })),
      }

    case 'revokeToken':
      return { ...state, tokens: state.tokens.filter((token) => token.id !== action.id) }

    case 'resetAll':
      return createSeedState(action.at)

    default:
      return state
  }
}
