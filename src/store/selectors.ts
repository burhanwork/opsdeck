import { averageUptime } from '../lib/uptime'
import { isOpen } from '../lib/incidentMachine'
import type { Health, Incident, OpsState, Person, Service } from '../lib/types'

export interface HealthCounts {
  ok: number
  warn: number
  err: number
  total: number
}

export function countHealth(services: Service[]): HealthCounts {
  return services.reduce<HealthCounts>(
    (acc, service) => ({
      ...acc,
      [service.health]: acc[service.health] + 1,
      total: acc.total + 1,
    }),
    { ok: 0, warn: 0, err: 0, total: 0 },
  )
}

export function worstHealth(services: Service[]): Health {
  if (services.some((s) => s.health === 'err')) {
    return 'err'
  }
  if (services.some((s) => s.health === 'warn')) {
    return 'warn'
  }
  return 'ok'
}

export function fleetUptime(services: Service[]): number {
  return averageUptime(services.map((s) => s.uptime90))
}

export function openIncidents(state: OpsState): Incident[] {
  return state.incidents.filter(isOpen)
}

export function sortIncidentsByRecency(incidents: Incident[]): Incident[] {
  return [...incidents].sort((a, b) => b.updatedAt - a.updatedAt)
}

export function findPerson(people: Person[], id: string): Person | undefined {
  return people.find((person) => person.id === id)
}

export function serviceById(services: Service[], id: string): Service | undefined {
  return services.find((service) => service.id === id)
}

export function incidentById(incidents: Incident[], id: string): Incident | undefined {
  return incidents.find((incident) => incident.id === id)
}
