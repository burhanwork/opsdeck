import { NavLink } from 'react-router-dom'
import { useOps } from '../store/OpsProvider'
import { openIncidents } from '../store/selectors'
import { Avatar } from './Avatar'

interface NavEntry {
  to: string
  label: string
  icon: string
}

const NAV: NavEntry[] = [
  { to: '/', label: 'Overview', icon: '◎' },
  { to: '/incidents', label: 'Incidents', icon: '⚑' },
  { to: '/monitors', label: 'Monitors', icon: '✦' },
  { to: '/on-call', label: 'On-call', icon: '☎' },
  { to: '/alerts', label: 'Alerts', icon: '⚟' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
]

export function Sidebar() {
  const state = useOps()
  const openCount = openIncidents(state).length

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo">O</div>
        <div>
          <div className="name">OpsDeck</div>
          <div className="env">Platform team</div>
        </div>
      </div>

      <nav className="nav">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="ic">{item.icon}</span>
            <span className="label">{item.label}</span>
            {item.to === '/incidents' && openCount > 0 && (
              <span className="count">{openCount}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="userchip">
          <Avatar initials="SM" />
          <div className="who">
            <b>Sana Malik</b>
            <span>Admin</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
