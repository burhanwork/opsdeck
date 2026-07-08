interface BarGraphProps {
  values: number[]
  spikeFrom?: number
  label?: string
}

export function BarGraph({ values, spikeFrom = Infinity, label }: BarGraphProps) {
  const max = Math.max(...values, 1)
  return (
    <div>
      {label && <div className="section-title">{label}</div>}
      <div className="bars" aria-hidden="true">
        {values.map((value, index) => (
          <i
            key={index}
            className={value >= spikeFrom ? 'spike' : undefined}
            style={{ height: `${Math.round((value / max) * 100)}%` }}
          />
        ))}
      </div>
    </div>
  )
}
