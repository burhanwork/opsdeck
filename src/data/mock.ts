export type ServiceStatus = 'ok' | 'warn' | 'err'

export interface Service {
  id: string
  name: string
  detail: string
  status: ServiceStatus
  latency: string
  latencyUnit: string
  spark: number[]
}

export interface Metric {
  value: string
  label: string
  ok?: boolean
}

export interface TimelineEntry {
  time: string
  lead: string
  rest: string
}

export type ShiftRole = 'PRIMARY' | 'BACKUP' | 'SCHEDULED'

export interface Shift {
  id: string
  avatar: string
  name: string
  detail: string
  role: ShiftRole
}

export interface Day {
  id: string
  label: string
  date: number
}

export const overview = {
  region: 'prod · us-east',
  headline: 'All systems operational',
  subline: '14 services · last checked 20s ago',
  uptime: '99.98%',
}

export const services: Service[] = [
  {
    id: 'api-gateway',
    name: 'API Gateway',
    detail: 'v2.14 · 8 pods',
    status: 'ok',
    latency: '42ms',
    latencyUnit: 'p95',
    spark: [40, 55, 45, 70, 52, 60, 85],
  },
  {
    id: 'postgres',
    name: 'Postgres primary',
    detail: '16.3 · 78% conn',
    status: 'ok',
    latency: '3.1ms',
    latencyUnit: 'query',
    spark: [35, 42, 50, 44, 47, 41, 56],
  },
  {
    id: 'job-queue',
    name: 'Job queue',
    detail: '1,204 pending · draining',
    status: 'warn',
    latency: '18s',
    latencyUnit: 'lag',
    spark: [30, 45, 65, 80, 88, 74, 66],
  },
  {
    id: 'cdn-edge',
    name: 'CDN / edge',
    detail: '212 PoPs',
    status: 'ok',
    latency: '11ms',
    latencyUnit: 'ttfb',
    spark: [50, 48, 52, 47, 51, 49, 53],
  },
  {
    id: 'auth',
    name: 'Auth service',
    detail: 'v5.2 · 4 pods',
    status: 'ok',
    latency: '67ms',
    latencyUnit: 'p95',
    spark: [38, 44, 40, 46, 43, 48, 50],
  },
]

export const incident = {
  id: 'INC-2087',
  sev: 'SEV-2 · INVESTIGATING',
  title: 'Elevated 5xx rate on checkout API after 14:05 deploy',
  meta: 'Opened 14:12 · affects checkout, payments · 2 responders',
  metrics: [
    { value: '4.7%', label: 'ERROR RATE' },
    { value: '820ms', label: 'P95 LATENCY' },
    { value: '12m', label: 'TIME OPEN', ok: true },
  ] as Metric[],
  graph: [12, 10, 14, 11, 13, 55, 88, 74, 62, 30],
  spikeFrom: 5,
  timeline: [
    { time: '14:22', lead: 'Rollback started', rest: '— deploy 8f2c41 reverting' },
    { time: '14:16', lead: 'Sana acknowledged', rest: '— paged via OpsDeck' },
    { time: '14:12', lead: 'Auto-detected', rest: '— error budget burn 14x' },
  ] as TimelineEntry[],
}

export const oncallTeam = 'Platform team'

export const week: Day[] = [
  { id: 'mon', label: 'MON', date: 11 },
  { id: 'tue', label: 'TUE', date: 12 },
  { id: 'wed', label: 'WED', date: 13 },
  { id: 'thu', label: 'THU', date: 14 },
  { id: 'fri', label: 'FRI', date: 15 },
  { id: 'sat', label: 'SAT', date: 16 },
]

export const defaultDay = 'wed'

interface ShiftGroup {
  heading: string
  action?: string
  shifts: Shift[]
}

export const shiftsByDay: Record<string, ShiftGroup[]> = {
  wed: [
    {
      heading: 'This shift',
      action: 'Swap',
      shifts: [
        {
          id: 'sana',
          avatar: '👩🏽‍💻',
          name: 'Sana Malik',
          detail: 'until Thu 09:00 · 2 pages this shift',
          role: 'PRIMARY',
        },
        {
          id: 'omar',
          avatar: '🧔🏻',
          name: 'Omar Farooq',
          detail: 'backup · escalation after 5 min',
          role: 'BACKUP',
        },
      ],
    },
    {
      heading: 'Next up',
      shifts: [
        {
          id: 'daniel',
          avatar: '👨🏼‍💻',
          name: 'Daniel Reyes',
          detail: 'Thu 09:00 → Sat 09:00',
          role: 'SCHEDULED',
        },
        {
          id: 'mina',
          avatar: '👩🏻‍🔬',
          name: 'Mina Park',
          detail: 'Sat 09:00 → Mon 09:00',
          role: 'SCHEDULED',
        },
      ],
    },
  ],
}

export function shiftsForDay(dayId: string): ShiftGroup[] {
  if (shiftsByDay[dayId]) {
    return shiftsByDay[dayId]
  }
  const day = week.find((d) => d.id === dayId)
  const isWeekend = dayId === 'sat'
  const primary: Shift = isWeekend
    ? { id: 'mina', avatar: '👩🏻‍🔬', name: 'Mina Park', detail: 'weekend rotation', role: 'PRIMARY' }
    : { id: 'daniel', avatar: '👨🏼‍💻', name: 'Daniel Reyes', detail: 'weekday rotation', role: 'PRIMARY' }
  return [
    {
      heading: `Shift · ${day?.label ?? ''}`,
      shifts: [
        primary,
        {
          id: 'omar',
          avatar: '🧔🏻',
          name: 'Omar Farooq',
          detail: 'backup · escalation after 5 min',
          role: 'BACKUP',
        },
      ],
    },
  ]
}

export const escalationPolicy = [
  '1. Page primary → wait 5 min',
  '2. Page backup → wait 5 min',
  '3. Page engineering lead · 📞 phone call',
]
