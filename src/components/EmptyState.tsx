interface EmptyStateProps {
  icon?: string
  title: string
  hint?: string
}

export function EmptyState({ icon = '✓', title, hint }: EmptyStateProps) {
  return (
    <div className="empty">
      <div className="ic">{icon}</div>
      <b>{title}</b>
      {hint && <span>{hint}</span>}
    </div>
  )
}
