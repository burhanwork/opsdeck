import { Badge, SeverityBadge } from '../components/Badge'
import { Switch } from '../components/Switch'
import { StatusDot } from '../components/StatusDot'
import { formatRelative } from '../lib/format'
import type { ChannelKind } from '../lib/types'
import { useNow } from '../lib/live'
import { useOps, useOpsDispatch } from '../store/OpsProvider'

const CHANNEL_ICON: Record<ChannelKind, string> = {
  slack: '#',
  email: '✉',
  webhook: '⇢',
}

const COMPARATOR: Record<string, string> = {
  above: '>',
  below: '<',
}

export function AlertsPage() {
  const state = useOps()
  const dispatch = useOpsDispatch()
  const now = useNow()

  const active = state.alertHistory.filter((a) => !a.resolved).length

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Alerts</h1>
          <p>
            {state.alertRules.filter((r) => r.enabled).length} active rules · {active} firing now
          </p>
        </div>
      </div>

      <div className="section-title">Alert rules</div>
      <div className="card" style={{ marginBottom: 24 }}>
        <table className="table">
          <thead>
            <tr>
              <th>Rule</th>
              <th>Condition</th>
              <th>Window</th>
              <th>Severity</th>
              <th>Channels</th>
              <th className="num">Enabled</th>
            </tr>
          </thead>
          <tbody>
            {state.alertRules.map((rule) => (
              <tr key={rule.id}>
                <td>
                  <b>{rule.name}</b>
                </td>
                <td className="mono muted">
                  {rule.metric} {COMPARATOR[rule.comparator]} {rule.threshold}
                </td>
                <td className="muted">{rule.window}</td>
                <td>
                  <SeverityBadge severity={rule.severity} />
                </td>
                <td>
                  <div className="row gap-8">
                    {rule.channelIds.map((cid) => {
                      const channel = state.channels.find((c) => c.id === cid)
                      return channel ? (
                        <Badge key={cid} tone="neutral">
                          {CHANNEL_ICON[channel.kind]} {channel.label}
                        </Badge>
                      ) : null
                    })}
                  </div>
                </td>
                <td className="num">
                  <Switch
                    on={rule.enabled}
                    onToggle={() => dispatch({ type: 'toggleAlertRule', id: rule.id })}
                    label={`Toggle ${rule.name}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid-2">
        <div>
          <div className="section-title">Notification channels</div>
          <div className="grid-3" style={{ gridTemplateColumns: '1fr' }}>
            {state.channels.map((channel) => (
              <div className="card channel-card" key={channel.id}>
                <div className="ic">{CHANNEL_ICON[channel.kind]}</div>
                <div className="info">
                  <b>{channel.label}</b>
                  <span className="mono">{channel.target}</span>
                </div>
                <Switch
                  on={channel.active}
                  onToggle={() => dispatch({ type: 'toggleChannel', id: channel.id })}
                  label={`Toggle ${channel.label}`}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="section-title">Alert history</div>
          <div className="card alert-feed">
            {state.alertHistory.map((event) => (
              <div className="af" key={event.id}>
                <StatusDot status={event.resolved ? 'ok' : 'err'} pulse={!event.resolved} />
                <div>
                  <b style={{ color: 'var(--white)', fontSize: 13, display: 'block' }}>
                    {event.ruleName}
                  </b>
                  <span className="val">{event.value}</span>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <SeverityBadge severity={event.severity} />
                  <div className="t">{formatRelative(event.at, now)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
