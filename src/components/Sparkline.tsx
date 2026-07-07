interface SparklineProps {
  values: number[]
}

export function Sparkline({ values }: SparklineProps) {
  const lastIndex = values.length - 1
  return (
    <div className="spark" aria-hidden="true">
      {values.map((value, index) => (
        <i
          key={index}
          className={index === lastIndex ? 'hi' : undefined}
          style={{ height: `${value}%` }}
        />
      ))}
    </div>
  )
}
