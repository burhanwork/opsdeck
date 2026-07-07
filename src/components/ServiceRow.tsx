import type { Service } from '../data/mock'
import { Sparkline } from './Sparkline'

interface ServiceRowProps {
  service: Service
}

export function ServiceRow({ service }: ServiceRowProps) {
  return (
    <div className="card svc">
      <div className={`dot3 ${service.status}`} />
      <div className="name">
        <b>{service.name}</b>
        <span>{service.detail}</span>
      </div>
      <Sparkline values={service.spark} />
      <div className="lat">
        <b>{service.latency}</b>
        <span className="muted">{service.latencyUnit}</span>
      </div>
    </div>
  )
}
