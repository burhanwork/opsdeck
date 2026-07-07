export type TabId = 'status' | 'incidents' | 'oncall' | 'settings'

interface TabItem {
  id: TabId
  icon: string
  label: string
}

const TABS: TabItem[] = [
  { id: 'status', icon: '🛰️', label: 'Status' },
  { id: 'incidents', icon: '🚨', label: 'Incidents' },
  { id: 'oncall', icon: '📟', label: 'On-call' },
  { id: 'settings', icon: '⚙️', label: 'Settings' },
]

interface TabBarProps {
  active: TabId
  onSelect: (id: TabId) => void
}

export function TabBar({ active, onSelect }: TabBarProps) {
  return (
    <nav className="tabbar">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={tab.id === active ? 'tab active' : 'tab'}
          aria-current={tab.id === active ? 'page' : undefined}
          onClick={() => onSelect(tab.id)}
        >
          <span className="ic">{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
