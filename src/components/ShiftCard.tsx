import type { Shift } from '../data/mock'

interface ShiftCardProps {
  shift: Shift
}

export function ShiftCard({ shift }: ShiftCardProps) {
  const badgeClass = shift.role === 'PRIMARY' ? 'badge2 primary2' : 'badge2 backup'
  return (
    <div className="card oncall">
      <div className="avatar">{shift.avatar}</div>
      <div className="who">
        <b>{shift.name}</b>
        <span>{shift.detail}</span>
      </div>
      <span className={badgeClass}>{shift.role}</span>
    </div>
  )
}
