import { useEffect, useState } from 'react'
import { ServiceRow } from '../components/ServiceRow'
import { overview, services as initialServices, type Service } from '../data/mock'

const TICK_MS = 3000
const MIN_BAR = 20
const MAX_BAR = 95

function clamp(value: number): number {
  return Math.max(MIN_BAR, Math.min(MAX_BAR, value))
}

// Deterministic-ish jitter that avoids Math.random so renders stay predictable.
function nextBar(previous: number, seed: number): number {
  const swing = ((seed % 7) - 3) * 6
  return clamp(previous + swing)
}

function advance(service: Service, tick: number): Service {
  const seed = tick + service.name.length
  const nextValue = nextBar(service.spark[service.spark.length - 1], seed)
  return {
    ...service,
    spark: [...service.spark.slice(1), nextValue],
  }
}

export function StatusScreen() {
  const [services, setServices] = useState<Service[]>(initialServices)
  const [tick, setTick] = useState(1)

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), TICK_MS)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (tick === 1) {
      return
    }
    setServices((prev) => prev.map((service, index) => advance(service, tick + index)))
  }, [tick])

  return (
    <div className="screen">
      <div className="pad">
        <div className="toprow">
          <h1>Systems</h1>
          <span className="muted">{overview.region}</span>
        </div>

        <div className="allok">
          <div className="pulse">🛰️</div>
          <div className="txt">
            <b>{overview.headline}</b>
            <span>{overview.subline}</span>
          </div>
          <div className="uptime">
            <b>{overview.uptime}</b>
            <span>30-day uptime</span>
          </div>
        </div>

        <div className="sechead">
          <b>Services</b>
          <button type="button">Filter ▾</button>
        </div>

        {services.map((service) => (
          <ServiceRow key={service.id} service={service} />
        ))}
      </div>
    </div>
  )
}
