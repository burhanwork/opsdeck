import type { Monitor } from '../lib/types'

export type OpsAction =
  | { type: 'advanceIncident'; id: string; actor: string; at: number }
  | { type: 'addIncidentNote'; id: string; actor: string; at: number; message: string }
  | { type: 'setPostmortem'; id: string; text: string }
  | { type: 'addMonitor'; monitor: Monitor }
  | { type: 'toggleMonitor'; id: string }
  | { type: 'toggleAlertRule'; id: string }
  | { type: 'toggleChannel'; id: string }
  | { type: 'toggleIntegration'; id: string }
  | { type: 'setShiftPerson'; shiftId: string; personId: string }
  | { type: 'revokeToken'; id: string }
  | { type: 'resetAll'; at: number }
