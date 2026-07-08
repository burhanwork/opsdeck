import { useState } from 'react'
import { Modal } from '../components/Modal'
import type { Monitor, MonitorType } from '../lib/types'

interface CreateMonitorModalProps {
  onClose: () => void
  onCreate: (monitor: Monitor) => void
}

const TYPES: { value: MonitorType; label: string }[] = [
  { value: 'http', label: 'HTTP(S)' },
  { value: 'tcp', label: 'TCP port' },
  { value: 'ping', label: 'Ping' },
  { value: 'ssl', label: 'SSL certificate' },
  { value: 'keyword', label: 'Keyword' },
]

const INTERVALS = [30, 60, 300, 3600]

interface FormErrors {
  name?: string
  target?: string
}

function validate(name: string, target: string, type: MonitorType): FormErrors {
  const errors: FormErrors = {}
  if (name.trim().length < 3) {
    errors.name = 'Name must be at least 3 characters.'
  }
  const value = target.trim()
  if (!value) {
    errors.target = 'A target is required.'
  } else if ((type === 'http' || type === 'keyword') && !/^https?:\/\/.+/.test(value)) {
    errors.target = 'Enter a full URL starting with http:// or https://'
  } else if ((type === 'tcp' || type === 'ssl') && !/^[\w.-]+:\d+$/.test(value)) {
    errors.target = 'Use host:port, e.g. db.internal:5432'
  }
  return errors
}

export function CreateMonitorModal({ onClose, onCreate }: CreateMonitorModalProps) {
  const [name, setName] = useState('')
  const [type, setType] = useState<MonitorType>('http')
  const [target, setTarget] = useState('')
  const [intervalSec, setIntervalSec] = useState(60)
  const [touched, setTouched] = useState(false)

  const errors = validate(name, target, type)
  const isValid = Object.keys(errors).length === 0

  const submit = () => {
    setTouched(true)
    if (!isValid) {
      return
    }
    const now = Date.now()
    const monitor: Monitor = {
      id: `mon-${now.toString(36)}`,
      name: name.trim(),
      type,
      target: target.trim(),
      intervalSec,
      state: 'up',
      lastCheckAt: now,
      responseMs: 0,
      history: Array.from({ length: 90 }, () => 100),
    }
    onCreate(monitor)
    onClose()
  }

  return (
    <Modal
      title="New monitor"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn primary" onClick={submit} disabled={touched && !isValid}>
            Create monitor
          </button>
        </>
      }
    >
      <div className="field">
        <label>Monitor name</label>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="Checkout flow"
        />
        {touched && errors.name && <div className="err-msg">{errors.name}</div>}
      </div>

      <div className="field-row">
        <div className="field">
          <label>Type</label>
          <select className="select" value={type} onChange={(e) => setType(e.target.value as MonitorType)}>
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Check interval</label>
          <select
            className="select"
            value={intervalSec}
            onChange={(e) => setIntervalSec(Number(e.target.value))}
          >
            {INTERVALS.map((i) => (
              <option key={i} value={i}>
                {i < 60 ? `${i}s` : `${i / 60}m`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Target</label>
        <input
          className="input mono"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder={type === 'tcp' || type === 'ssl' ? 'db.internal:5432' : 'https://api.example.com/health'}
        />
        {touched && errors.target && <div className="err-msg">{errors.target}</div>}
      </div>
    </Modal>
  )
}
