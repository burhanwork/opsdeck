import { hashSeed, makeRng, rngInt } from './rng'
import type {
  AlertEvent,
  AlertRule,
  ApiToken,
  EscalationStep,
  Incident,
  Integration,
  Monitor,
  MonitorType,
  NotificationChannel,
  OpsState,
  Person,
  Service,
  ServiceTier,
  ShiftBlock,
  TeamMember,
  TimelineEvent,
} from './types'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

interface ServiceSeed {
  id: string
  name: string
  tier: ServiceTier
  owner: string
  version: string
  health: Service['health']
  latencyMs: number
  errorRate: number
  throughput: number
  uptime90: number
}

const SERVICE_SEEDS: ServiceSeed[] = [
  { id: 'api-gateway', name: 'api-gateway', tier: 'edge', owner: 'Platform', version: 'v2.14.1', health: 'ok', latencyMs: 42, errorRate: 0.04, throughput: 8200, uptime90: 99.98 },
  { id: 'web-frontend', name: 'web-frontend', tier: 'edge', owner: 'Web', version: 'v6.8.0', health: 'ok', latencyMs: 88, errorRate: 0.02, throughput: 5400, uptime90: 99.99 },
  { id: 'checkout-svc', name: 'checkout-svc', tier: 'core', owner: 'Payments', version: 'v3.2.7', health: 'err', latencyMs: 820, errorRate: 4.7, throughput: 1900, uptime90: 99.74 },
  { id: 'payments-api', name: 'payments-api', tier: 'core', owner: 'Payments', version: 'v4.1.0', health: 'warn', latencyMs: 210, errorRate: 0.9, throughput: 1650, uptime90: 99.91 },
  { id: 'auth-svc', name: 'auth-svc', tier: 'core', owner: 'Identity', version: 'v5.2.3', health: 'ok', latencyMs: 67, errorRate: 0.03, throughput: 4300, uptime90: 99.97 },
  { id: 'catalog-svc', name: 'catalog-svc', tier: 'core', owner: 'Commerce', version: 'v2.9.4', health: 'ok', latencyMs: 54, errorRate: 0.06, throughput: 3800, uptime90: 99.96 },
  { id: 'search-svc', name: 'search-svc', tier: 'core', owner: 'Discovery', version: 'v1.7.2', health: 'warn', latencyMs: 140, errorRate: 0.7, throughput: 2600, uptime90: 99.89 },
  { id: 'notifications', name: 'notifications', tier: 'async', owner: 'Growth', version: 'v2.0.1', health: 'ok', latencyMs: 95, errorRate: 0.11, throughput: 900, uptime90: 99.95 },
  { id: 'billing-worker', name: 'billing-worker', tier: 'async', owner: 'Payments', version: 'v3.5.0', health: 'warn', latencyMs: 18000, errorRate: 0.4, throughput: 420, uptime90: 99.82 },
  { id: 'postgres-main', name: 'postgres-main', tier: 'data', owner: 'DBRE', version: '16.3', health: 'ok', latencyMs: 3, errorRate: 0.01, throughput: 12000, uptime90: 99.99 },
  { id: 'redis-cache', name: 'redis-cache', tier: 'data', owner: 'DBRE', version: '7.2', health: 'ok', latencyMs: 1, errorRate: 0.0, throughput: 24000, uptime90: 100 },
  { id: 'kafka-events', name: 'kafka-events', tier: 'data', owner: 'Platform', version: '3.6', health: 'ok', latencyMs: 12, errorRate: 0.02, throughput: 15600, uptime90: 99.98 },
  { id: 'cdn-edge', name: 'cdn-edge', tier: 'edge', owner: 'Platform', version: 'n/a', health: 'ok', latencyMs: 11, errorRate: 0.01, throughput: 41000, uptime90: 99.99 },
  { id: 'analytics-svc', name: 'analytics-svc', tier: 'async', owner: 'Data', version: 'v1.4.9', health: 'ok', latencyMs: 240, errorRate: 0.2, throughput: 780, uptime90: 99.93 },
]

function buildSpark(id: string, health: Service['health']): number[] {
  const rng = makeRng(hashSeed(id))
  const base = health === 'err' ? 62 : health === 'warn' ? 48 : 36
  const swing = health === 'err' ? 34 : health === 'warn' ? 22 : 16
  return Array.from({ length: 24 }, () => base + rngInt(rng, -swing, swing))
    .map((v) => Math.min(96, Math.max(8, v)))
}

function buildServices(): Service[] {
  return SERVICE_SEEDS.map((seed) => ({
    ...seed,
    spark: buildSpark(seed.id, seed.health),
  }))
}

const PEOPLE: Person[] = [
  { id: 'sana', name: 'Sana Malik', handle: 'sana', avatar: 'SM' },
  { id: 'omar', name: 'Omar Farooq', handle: 'omar', avatar: 'OF' },
  { id: 'daniel', name: 'Daniel Reyes', handle: 'dreyes', avatar: 'DR' },
  { id: 'mina', name: 'Mina Park', handle: 'mina', avatar: 'MP' },
  { id: 'theo', name: 'Theo Almeida', handle: 'theo', avatar: 'TA' },
  { id: 'priya', name: 'Priya Nair', handle: 'priya', avatar: 'PN' },
]

function buildIncidents(now: number): Incident[] {
  const checkoutTimeline: TimelineEvent[] = [
    { id: 'inc-2087-mitigated', at: now - 4 * MINUTE, state: 'mitigated', actor: 'Omar Farooq', message: 'Rolled back deploy 8f2c41, error rate falling' },
    { id: 'inc-2087-acknowledged', at: now - 9 * MINUTE, state: 'acknowledged', actor: 'Sana Malik', message: 'Acknowledged, paging payments on-call' },
    { id: 'inc-2087-detected', at: now - 13 * MINUTE, state: 'detected', actor: 'OpsDeck', message: 'Error budget burn 14x on checkout-svc' },
  ]

  const searchTimeline: TimelineEvent[] = [
    { id: 'inc-2085-acknowledged', at: now - 46 * MINUTE, state: 'acknowledged', actor: 'Daniel Reyes', message: 'Investigating elevated query latency' },
    { id: 'inc-2085-detected', at: now - 52 * MINUTE, state: 'detected', actor: 'OpsDeck', message: 'p95 latency above 120ms for 5m' },
  ]

  const cdnTimeline: TimelineEvent[] = [
    { id: 'inc-2081-resolved', at: now - 20 * HOUR, state: 'resolved', actor: 'Mina Park', message: 'Upstream provider confirmed recovery' },
    { id: 'inc-2081-mitigated', at: now - 21 * HOUR, state: 'mitigated', actor: 'Mina Park', message: 'Shifted traffic to secondary PoPs' },
    { id: 'inc-2081-acknowledged', at: now - 22 * HOUR, state: 'acknowledged', actor: 'Theo Almeida', message: 'Acknowledged, correlating with provider status' },
    { id: 'inc-2081-detected', at: now - 22 * HOUR - 20 * MINUTE, state: 'detected', actor: 'OpsDeck', message: 'TTFB regression in eu-west edge' },
  ]

  return [
    {
      id: 'INC-2087',
      title: 'Elevated 5xx rate on checkout-svc after 14:05 deploy',
      severity: 'SEV-2',
      state: 'mitigated',
      openedAt: now - 13 * MINUTE,
      updatedAt: now - 4 * MINUTE,
      impactedServiceIds: ['checkout-svc', 'payments-api'],
      responders: ['sana', 'omar'],
      errorRate: 4.7,
      latencyMs: 820,
      errorBurn: 14,
      graph: [12, 10, 14, 11, 13, 55, 88, 74, 62, 41, 28, 18],
      timeline: checkoutTimeline,
      postmortem:
        'Deploy 8f2c41 shipped a connection-pool change that starved checkout-svc under peak load. Rollback restored error rates within four minutes. Follow-ups: add a pool-saturation alert and a canary gate on checkout deploys.',
    },
    {
      id: 'INC-2085',
      title: 'Search latency regression on search-svc',
      severity: 'SEV-3',
      state: 'acknowledged',
      openedAt: now - 52 * MINUTE,
      updatedAt: now - 46 * MINUTE,
      impactedServiceIds: ['search-svc'],
      responders: ['daniel'],
      errorRate: 0.7,
      latencyMs: 140,
      errorBurn: 3,
      graph: [40, 38, 44, 50, 62, 70, 66, 58, 61, 64, 60, 57],
      timeline: searchTimeline,
      postmortem: '',
    },
    {
      id: 'INC-2081',
      title: 'CDN TTFB regression in eu-west edge',
      severity: 'SEV-2',
      state: 'resolved',
      openedAt: now - 22 * HOUR - 20 * MINUTE,
      updatedAt: now - 20 * HOUR,
      impactedServiceIds: ['cdn-edge', 'web-frontend'],
      responders: ['theo', 'mina'],
      errorRate: 1.2,
      latencyMs: 310,
      errorBurn: 6,
      graph: [20, 22, 45, 70, 80, 76, 60, 40, 25, 18, 14, 12],
      timeline: cdnTimeline,
      postmortem:
        'Third-party CDN provider had a partial outage in eu-west. Traffic was shifted to secondary PoPs, restoring TTFB. No customer-facing data loss.',
    },
  ]
}

interface MonitorSeed {
  id: string
  name: string
  type: MonitorType
  target: string
  intervalSec: number
  state: Monitor['state']
  responseMs: number
  uptime: number
}

const MONITOR_SEEDS: MonitorSeed[] = [
  { id: 'mon-api', name: 'API health', type: 'http', target: 'https://api.opsdeck.io/health', intervalSec: 30, state: 'up', responseMs: 142, uptime: 99.98 },
  { id: 'mon-web', name: 'Marketing site', type: 'http', target: 'https://opsdeck.io', intervalSec: 60, state: 'up', responseMs: 88, uptime: 99.99 },
  { id: 'mon-checkout', name: 'Checkout flow', type: 'keyword', target: 'https://app.opsdeck.io/checkout', intervalSec: 60, state: 'down', responseMs: 0, uptime: 99.71 },
  { id: 'mon-pg', name: 'Postgres primary', type: 'tcp', target: 'db-main.internal:5432', intervalSec: 30, state: 'up', responseMs: 4, uptime: 99.99 },
  { id: 'mon-redis', name: 'Redis cache', type: 'tcp', target: 'redis.internal:6379', intervalSec: 30, state: 'up', responseMs: 2, uptime: 100 },
  { id: 'mon-ssl', name: 'API TLS cert', type: 'ssl', target: 'api.opsdeck.io:443', intervalSec: 3600, state: 'up', responseMs: 60, uptime: 100 },
  { id: 'mon-ping', name: 'Edge us-east', type: 'ping', target: '10.0.4.12', intervalSec: 30, state: 'up', responseMs: 11, uptime: 99.97 },
  { id: 'mon-search', name: 'Search endpoint', type: 'http', target: 'https://api.opsdeck.io/search', intervalSec: 60, state: 'paused', responseMs: 140, uptime: 99.9 },
]

function buildMonitorHistory(id: string, uptime: number): number[] {
  const rng = makeRng(hashSeed(`mon-${id}`))
  const badDays = Math.round((100 - uptime) * 6)
  return Array.from({ length: 90 }, (_, i) => {
    if (i >= 90 - badDays && rng() > 0.4) {
      return 90 + rngInt(rng, -6, 8)
    }
    return rng() > 0.96 ? 99.4 + rng() * 0.5 : 100
  })
}

function buildMonitors(now: number): Monitor[] {
  return MONITOR_SEEDS.map((seed, i) => ({
    id: seed.id,
    name: seed.name,
    type: seed.type,
    target: seed.target,
    intervalSec: seed.intervalSec,
    state: seed.state,
    lastCheckAt: now - (i + 1) * 7 * 1000,
    responseMs: seed.responseMs,
    history: buildMonitorHistory(seed.id, seed.uptime),
  }))
}

function buildShifts(): ShiftBlock[] {
  const primaryRotation = ['sana', 'daniel', 'mina', 'theo', 'sana', 'priya', 'daniel']
  const secondaryRotation = ['omar', 'priya', 'omar', 'daniel', 'mina', 'theo', 'omar']
  const shifts: ShiftBlock[] = []
  for (let day = 0; day < 7; day++) {
    shifts.push({
      id: `primary-${day}`,
      layer: 'primary',
      personId: primaryRotation[day],
      dayIndex: day,
      startHour: 9,
      endHour: 21,
    })
    shifts.push({
      id: `secondary-${day}`,
      layer: 'secondary',
      personId: secondaryRotation[day],
      dayIndex: day,
      startHour: 21,
      endHour: 9,
    })
  }
  return shifts
}

const ESCALATION: EscalationStep[] = [
  { id: 'esc-1', after: 'Immediately', target: 'Primary on-call', via: 'Push + SMS' },
  { id: 'esc-2', after: 'After 5 min', target: 'Secondary on-call', via: 'Push + Phone' },
  { id: 'esc-3', after: 'After 10 min', target: 'Engineering lead', via: 'Phone call' },
  { id: 'esc-4', after: 'After 15 min', target: 'Incident commander', via: 'Phone + Slack' },
]

const CHANNELS: NotificationChannel[] = [
  { id: 'ch-slack-inc', kind: 'slack', label: '#incidents', target: 'platform.slack.com', active: true },
  { id: 'ch-slack-alerts', kind: 'slack', label: '#alerts-prod', target: 'platform.slack.com', active: true },
  { id: 'ch-email', kind: 'email', label: 'On-call email', target: 'oncall@opsdeck.io', active: true },
  { id: 'ch-webhook', kind: 'webhook', label: 'PagerDuty bridge', target: 'https://events.pd.com/integration', active: false },
]

const ALERT_RULES: AlertRule[] = [
  { id: 'rule-5xx', name: 'High 5xx rate', metric: 'error_rate', comparator: 'above', threshold: 2, window: '5m', severity: 'SEV-2', channelIds: ['ch-slack-alerts', 'ch-email'], enabled: true },
  { id: 'rule-latency', name: 'p95 latency', metric: 'latency_p95_ms', comparator: 'above', threshold: 500, window: '10m', severity: 'SEV-3', channelIds: ['ch-slack-alerts'], enabled: true },
  { id: 'rule-uptime', name: 'Endpoint down', metric: 'uptime', comparator: 'below', threshold: 100, window: '1m', severity: 'SEV-1', channelIds: ['ch-slack-inc', 'ch-email', 'ch-webhook'], enabled: true },
  { id: 'rule-lag', name: 'Queue lag', metric: 'queue_lag_s', comparator: 'above', threshold: 30, window: '5m', severity: 'SEV-3', channelIds: ['ch-slack-alerts'], enabled: true },
  { id: 'rule-cpu', name: 'CPU saturation', metric: 'cpu_pct', comparator: 'above', threshold: 85, window: '10m', severity: 'SEV-3', channelIds: ['ch-slack-alerts'], enabled: false },
]

function buildAlertHistory(now: number): AlertEvent[] {
  return [
    { id: 'ae-1', at: now - 13 * MINUTE, ruleId: 'rule-5xx', ruleName: 'High 5xx rate', severity: 'SEV-2', value: '4.7% > 2%', resolved: false },
    { id: 'ae-2', at: now - 46 * MINUTE, ruleId: 'rule-latency', ruleName: 'p95 latency', severity: 'SEV-3', value: '620ms > 500ms', resolved: false },
    { id: 'ae-3', at: now - 3 * HOUR, ruleId: 'rule-lag', ruleName: 'Queue lag', severity: 'SEV-3', value: '42s > 30s', resolved: true },
    { id: 'ae-4', at: now - 20 * HOUR, ruleId: 'rule-uptime', ruleName: 'Endpoint down', severity: 'SEV-1', value: 'cdn-edge down', resolved: true },
    { id: 'ae-5', at: now - 26 * HOUR, ruleId: 'rule-latency', ruleName: 'p95 latency', severity: 'SEV-3', value: '540ms > 500ms', resolved: true },
    { id: 'ae-6', at: now - 2 * DAY, ruleId: 'rule-5xx', ruleName: 'High 5xx rate', severity: 'SEV-2', value: '2.4% > 2%', resolved: true },
  ]
}

const INTEGRATIONS: Integration[] = [
  { id: 'int-slack', name: 'Slack', category: 'Chat', connected: true, detail: '2 channels · platform workspace' },
  { id: 'int-pd', name: 'PagerDuty', category: 'Paging', connected: true, detail: 'Escalation bridge active' },
  { id: 'int-datadog', name: 'Datadog', category: 'Metrics', connected: true, detail: 'Ingesting 14 services' },
  { id: 'int-github', name: 'GitHub', category: 'Deploys', connected: true, detail: 'Deploy markers on timeline' },
  { id: 'int-jira', name: 'Jira', category: 'Tickets', connected: false, detail: 'Auto-create postmortem tickets' },
  { id: 'int-statuspage', name: 'Statuspage', category: 'Comms', connected: false, detail: 'Publish public incidents' },
  { id: 'int-grafana', name: 'Grafana', category: 'Dashboards', connected: true, detail: 'Embedded panels linked' },
  { id: 'int-opsgenie', name: 'Opsgenie', category: 'Paging', connected: false, detail: 'Alternate paging provider' },
]

function buildTokens(now: number): ApiToken[] {
  return [
    { id: 'tok-1', label: 'Terraform CI', masked: 'od_live_••••••••4f2a', scope: 'read-write', createdAt: now - 40 * DAY, lastUsedAt: now - 2 * HOUR },
    { id: 'tok-2', label: 'Grafana reader', masked: 'od_live_••••••••9c71', scope: 'read-only', createdAt: now - 120 * DAY, lastUsedAt: now - 30 * MINUTE },
    { id: 'tok-3', label: 'Deploy webhook', masked: 'od_live_••••••••1b88', scope: 'events', createdAt: now - 12 * DAY, lastUsedAt: now - 6 * HOUR },
  ]
}

const TEAM: TeamMember[] = [
  { id: 'sana', name: 'Sana Malik', email: 'sana@opsdeck.io', role: 'Admin', avatar: 'SM' },
  { id: 'omar', name: 'Omar Farooq', email: 'omar@opsdeck.io', role: 'Responder', avatar: 'OF' },
  { id: 'daniel', name: 'Daniel Reyes', email: 'daniel@opsdeck.io', role: 'Responder', avatar: 'DR' },
  { id: 'mina', name: 'Mina Park', email: 'mina@opsdeck.io', role: 'Responder', avatar: 'MP' },
  { id: 'theo', name: 'Theo Almeida', email: 'theo@opsdeck.io', role: 'Manager', avatar: 'TA' },
  { id: 'priya', name: 'Priya Nair', email: 'priya@opsdeck.io', role: 'Billing', avatar: 'PN' },
]

export function createSeedState(now: number): OpsState {
  return {
    services: buildServices(),
    incidents: buildIncidents(now),
    monitors: buildMonitors(now),
    people: PEOPLE,
    shifts: buildShifts(),
    escalation: ESCALATION,
    alertRules: ALERT_RULES,
    channels: CHANNELS,
    alertHistory: buildAlertHistory(now),
    integrations: INTEGRATIONS,
    tokens: buildTokens(now),
    team: TEAM,
  }
}

export const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
