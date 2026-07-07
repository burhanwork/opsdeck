const ROWS = [
  { label: 'Environment', value: 'prod · us-east' },
  { label: 'Alert channel', value: '#platform-oncall' },
  { label: 'Paging provider', value: 'OpsDeck native' },
  { label: 'Error budget policy', value: '99.9% monthly' },
  { label: 'Quiet hours', value: 'Off' },
]

export function SettingsScreen() {
  return (
    <div className="screen">
      <div className="pad">
        <div className="toprow">
          <h1>Settings</h1>
          <span className="muted">Platform team</span>
        </div>
        <div style={{ marginTop: '14px' }}>
          {ROWS.map((row) => (
            <div className="card oncall" key={row.label}>
              <div className="who">
                <b>{row.label}</b>
                <span>{row.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
