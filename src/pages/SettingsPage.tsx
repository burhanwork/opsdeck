import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Badge } from '../components/Badge'
import { Switch } from '../components/Switch'
import { formatRelative, formatDayLabel } from '../lib/format'
import { useNow } from '../lib/live'
import { useOps, useOpsDispatch } from '../store/OpsProvider'

type Tab = 'team' | 'integrations' | 'tokens'

const TABS: { key: Tab; label: string }[] = [
  { key: 'team', label: 'Team' },
  { key: 'integrations', label: 'Integrations' },
  { key: 'tokens', label: 'API tokens' },
]

export function SettingsPage() {
  const state = useOps()
  const dispatch = useOpsDispatch()
  const now = useNow()
  const [tab, setTab] = useState<Tab>('team')

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Team, integrations, and API access</p>
        </div>
      </div>

      <div className="settings-tabs">
        {TABS.map((t) => (
          <button key={t.key} type="button" className={tab === t.key ? 'on' : ''} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'team' && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.team.map((member) => (
                <tr key={member.id}>
                  <td>
                    <div className="row gap-8">
                      <Avatar initials={member.avatar} />
                      <b>{member.name}</b>
                    </div>
                  </td>
                  <td className="muted mono">{member.email}</td>
                  <td>
                    <Badge tone={member.role === 'Admin' ? 'info' : 'neutral'}>{member.role}</Badge>
                  </td>
                  <td className="num">
                    <button type="button" className="btn sm ghost">
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'integrations' && (
        <div className="grid-3">
          {state.integrations.map((integration) => (
            <div className="card integration-card" key={integration.id}>
              <div className="ic">{integration.name.charAt(0)}</div>
              <div className="info">
                <b>{integration.name}</b>
                <span>{integration.detail}</span>
              </div>
              <Switch
                on={integration.connected}
                onToggle={() => dispatch({ type: 'toggleIntegration', id: integration.id })}
                label={`Toggle ${integration.name}`}
              />
            </div>
          ))}
        </div>
      )}

      {tab === 'tokens' && (
        <div className="card">
          <div className="card-head">
            <b>API tokens</b>
            <button type="button" className="btn sm primary">
              + Generate token
            </button>
          </div>
          {state.tokens.map((token) => (
            <div className="token-row" key={token.id}>
              <div style={{ minWidth: 150 }}>
                <b style={{ color: 'var(--white)', display: 'block', fontSize: 13 }}>{token.label}</b>
                <span className="muted" style={{ fontSize: 11 }}>
                  Created {formatDayLabel(token.createdAt)} · used {formatRelative(token.lastUsedAt, now)}
                </span>
              </div>
              <span className="key">{token.masked}</span>
              <Badge tone="neutral">{token.scope}</Badge>
              <button
                type="button"
                className="btn sm danger"
                style={{ marginLeft: 'auto' }}
                onClick={() => dispatch({ type: 'revokeToken', id: token.id })}
              >
                Revoke
              </button>
            </div>
          ))}
          {state.tokens.length === 0 && (
            <div className="card-pad">
              <p className="muted" style={{ fontSize: 13 }}>
                No active tokens. Generate one to authenticate the OpsDeck API.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
