export type Environment = 'prod' | 'staging'

export type Health = 'ok' | 'warn' | 'err'

export type ServiceTier = 'edge' | 'core' | 'data' | 'async'

export interface Service {
  id: string
  name: string
  tier: ServiceTier
  owner: string
  version: string
  health: Health
  latencyMs: number
  errorRate: number
  throughput: number
  uptime90: number
  spark: number[]
}

export type Severity = 'SEV-1' | 'SEV-2' | 'SEV-3'

export type IncidentState = 'detected' | 'acknowledged' | 'mitigated' | 'resolved'

export interface TimelineEvent {
  id: string
  at: number
  state: IncidentState | 'note'
  actor: string
  message: string
}

export interface Incident {
  id: string
  title: string
  severity: Severity
  state: IncidentState
  openedAt: number
  updatedAt: number
  impactedServiceIds: string[]
  responders: string[]
  errorRate: number
  latencyMs: number
  errorBurn: number
  graph: number[]
  timeline: TimelineEvent[]
  postmortem: string
}

export type MonitorType = 'http' | 'tcp' | 'ping' | 'ssl' | 'keyword'

export type MonitorState = 'up' | 'down' | 'paused'

export interface Monitor {
  id: string
  name: string
  type: MonitorType
  target: string
  intervalSec: number
  state: MonitorState
  lastCheckAt: number
  responseMs: number
  history: number[]
}

export type ShiftLayer = 'primary' | 'secondary'

export interface Person {
  id: string
  name: string
  handle: string
  avatar: string
}

export interface ShiftBlock {
  id: string
  layer: ShiftLayer
  personId: string
  dayIndex: number
  startHour: number
  endHour: number
}

export interface EscalationStep {
  id: string
  after: string
  target: string
  via: string
}

export type AlertComparator = 'above' | 'below'

export interface AlertRule {
  id: string
  name: string
  metric: string
  comparator: AlertComparator
  threshold: number
  window: string
  severity: Severity
  channelIds: string[]
  enabled: boolean
}

export type ChannelKind = 'slack' | 'email' | 'webhook'

export interface NotificationChannel {
  id: string
  kind: ChannelKind
  label: string
  target: string
  active: boolean
}

export interface AlertEvent {
  id: string
  at: number
  ruleId: string
  ruleName: string
  severity: Severity
  value: string
  resolved: boolean
}

export interface Integration {
  id: string
  name: string
  category: string
  connected: boolean
  detail: string
}

export interface ApiToken {
  id: string
  label: string
  masked: string
  scope: string
  createdAt: number
  lastUsedAt: number
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  avatar: string
}

export interface OpsState {
  services: Service[]
  incidents: Incident[]
  monitors: Monitor[]
  people: Person[]
  shifts: ShiftBlock[]
  escalation: EscalationStep[]
  alertRules: AlertRule[]
  channels: NotificationChannel[]
  alertHistory: AlertEvent[]
  integrations: Integration[]
  tokens: ApiToken[]
  team: TeamMember[]
}
