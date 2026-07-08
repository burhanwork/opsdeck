interface SwitchProps {
  on: boolean
  onToggle: () => void
  label: string
}

export function Switch({ on, onToggle, label }: SwitchProps) {
  return (
    <button
      type="button"
      className={`switch${on ? ' on' : ''}`}
      onClick={onToggle}
      role="switch"
      aria-checked={on}
      aria-label={label}
    />
  )
}
