import { useEffect, useRef, useState } from 'react'
import type { Environment, Service } from './types'

const TICK_MS = 3000
const CLOCK_MS = 15000

/**
 * A ticking wall-clock timestamp for relative labels ("13m ago"). Updates on a
 * slow interval so the whole tree does not re-render every second.
 */
export function useNow(intervalMs: number = CLOCK_MS): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

function jitter(value: number, pct: number): number {
  const delta = (Math.random() * 2 - 1) * value * pct
  return value + delta
}

function envScale(env: Environment): number {
  return env === 'staging' ? 0.35 : 1
}

function nudgeSpark(spark: number[]): number[] {
  const next = spark.slice(1)
  const last = spark[spark.length - 1]
  const point = Math.min(96, Math.max(8, last + (Math.random() * 24 - 12)))
  next.push(point)
  return next
}

/**
 * Overlays small live jitter on the seeded service metrics so the Overview grid
 * feels like it is streaming. Healthy services drift gently; degraded ones swing
 * harder. The seeded array stays the immutable source of truth — this only
 * produces a display copy.
 */
export function useLiveServices(services: Service[], env: Environment): Service[] {
  const [live, setLive] = useState<Service[]>(services)
  const baseRef = useRef(services)

  useEffect(() => {
    baseRef.current = services
    setLive(services)
  }, [services])

  useEffect(() => {
    const id = window.setInterval(() => {
      setLive((current) =>
        current.map((service) => {
          const swing = service.health === 'ok' ? 0.06 : service.health === 'warn' ? 0.12 : 0.18
          return {
            ...service,
            latencyMs: Math.max(1, jitter(service.latencyMs, swing)),
            errorRate: Math.max(0, jitter(service.errorRate || 0.01, swing)),
            throughput: Math.max(0, Math.round(jitter(service.throughput, swing) * envScale(env))),
            spark: nudgeSpark(service.spark),
          }
        }),
      )
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [env])

  return live
}
