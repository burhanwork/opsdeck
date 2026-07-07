import { useState } from 'react'
import { incident } from '../data/mock'

export function IncidentScreen() {
  const [acknowledged, setAcknowledged] = useState(false)

  const sevLabel = acknowledged ? 'SEV-2 · ACKNOWLEDGED' : incident.sev

  return (
    <div className="screen">
      <div className="pad">
        <div className="backrow">
          <div className="backbtn">‹</div>
          <h1 style={{ fontSize: '18px' }}>{incident.id}</h1>
          <div className={acknowledged ? 'sev ackd' : 'sev'}>{sevLabel}</div>
        </div>

        <div className="inc-title">
          <b>{incident.title}</b>
          <span>{incident.meta}</span>
        </div>

        <div className="metrics">
          {incident.metrics.map((metric) => (
            <div className={metric.ok ? 'card m okm' : 'card m'} key={metric.label}>
              <b>{metric.value}</b>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>

        <div className="card graph">
          <b>5xx per minute</b>
          <div className="gbars">
            {incident.graph.map((height, index) => (
              <i
                key={index}
                className={index >= incident.spikeFrom && height > 40 ? 'spike' : undefined}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>

        <div className="sechead">
          <b>Timeline</b>
        </div>
        {acknowledged && (
          <div className="tl2">
            <span className="t">now</span>
            <span>
              <b>You acknowledged</b> — responding via OpsDeck
            </span>
          </div>
        )}
        {incident.timeline.map((entry) => (
          <div className="tl2" key={entry.time}>
            <span className="t">{entry.time}</span>
            <span>
              <b>{entry.lead}</b> {entry.rest}
            </span>
          </div>
        ))}

        <button
          type="button"
          className={acknowledged ? 'ack ackd' : 'ack'}
          onClick={() => setAcknowledged((value) => !value)}
        >
          {acknowledged ? 'Acknowledged ✓ · tap to undo' : 'Acknowledge · escalate ▾'}
        </button>
      </div>
    </div>
  )
}
