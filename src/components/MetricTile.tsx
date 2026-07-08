interface MetricTileProps {
  label: string
  value: string
  detail?: string
  tone?: 'ok' | 'warn' | 'err' | 'cyan'
}

export function MetricTile({ label, value, detail, tone }: MetricTileProps) {
  return (
    <div className="tile">
      <div className="k">{label}</div>
      <div className={`v${tone ? ` ${tone}` : ''}`}>{value}</div>
      {detail && <div className="d">{detail}</div>}
    </div>
  )
}
