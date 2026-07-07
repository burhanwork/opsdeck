import { useState } from 'react'
import { ShiftCard } from '../components/ShiftCard'
import { defaultDay, escalationPolicy, oncallTeam, shiftsForDay, week } from '../data/mock'

export function OncallScreen() {
  const [selectedDay, setSelectedDay] = useState(defaultDay)
  const groups = shiftsForDay(selectedDay)

  return (
    <div className="screen">
      <div className="pad">
        <div className="toprow">
          <h1>On-call</h1>
          <span className="muted">{oncallTeam}</span>
        </div>

        <div className="week" role="tablist" aria-label="Week">
          {week.map((day) => (
            <button
              key={day.id}
              type="button"
              role="tab"
              aria-selected={day.id === selectedDay}
              className={day.id === selectedDay ? 'day on' : 'day'}
              onClick={() => setSelectedDay(day.id)}
            >
              <small>{day.label}</small>
              <b>{day.date}</b>
            </button>
          ))}
        </div>

        {groups.map((group) => (
          <div key={group.heading}>
            <div className="sechead">
              <b>{group.heading}</b>
              {group.action && <button type="button">{group.action}</button>}
            </div>
            {group.shifts.map((shift) => (
              <ShiftCard key={shift.id} shift={shift} />
            ))}
          </div>
        ))}

        <div className="sechead">
          <b>Escalation policy</b>
        </div>
        <div className="card policy">
          {escalationPolicy.map((line, index) => (
            <div key={index}>{line}</div>
          ))}
        </div>
      </div>
    </div>
  )
}
