interface AvatarProps {
  initials: string
  large?: boolean
}

export function Avatar({ initials, large = false }: AvatarProps) {
  return <span className={`avatar${large ? ' lg' : ''}`}>{initials}</span>
}
