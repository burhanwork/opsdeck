interface StatusDotProps {
  status: string
  pulse?: boolean
}

export function StatusDot({ status, pulse = false }: StatusDotProps) {
  return <span className={`dot ${status}${pulse ? ' pulse' : ''}`} aria-hidden="true" />
}
