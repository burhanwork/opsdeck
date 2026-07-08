import type { Health, IncidentState, Severity } from '../lib/types'

interface BadgeProps {
  tone: 'ok' | 'warn' | 'err' | 'info' | 'neutral' | 'sev1' | 'sev2' | 'sev3'
  children: React.ReactNode
}

export function Badge({ tone, children }: BadgeProps) {
  return <span className={`badge ${tone}`}>{children}</span>
}

const HEALTH_LABEL: Record<Health, string> = {
  ok: 'Operational',
  warn: 'Degraded',
  err: 'Down',
}

export function HealthBadge({ health }: { health: Health }) {
  return <Badge tone={health}>{HEALTH_LABEL[health]}</Badge>
}

const SEV_TONE: Record<Severity, 'sev1' | 'sev2' | 'sev3'> = {
  'SEV-1': 'sev1',
  'SEV-2': 'sev2',
  'SEV-3': 'sev3',
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <Badge tone={SEV_TONE[severity]}>{severity}</Badge>
}

const STATE_TONE: Record<IncidentState, 'err' | 'warn' | 'info' | 'ok'> = {
  detected: 'err',
  acknowledged: 'warn',
  mitigated: 'info',
  resolved: 'ok',
}

export function IncidentStateBadge({ state }: { state: IncidentState }) {
  const label = state.charAt(0).toUpperCase() + state.slice(1)
  return <Badge tone={STATE_TONE[state]}>{label}</Badge>
}
