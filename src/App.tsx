import { useState } from 'react'
import { StatusBar } from './components/StatusBar'
import { TabBar, type TabId } from './components/TabBar'
import { StatusScreen } from './screens/StatusScreen'
import { IncidentScreen } from './screens/IncidentScreen'
import { OncallScreen } from './screens/OncallScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import './theme.css'

const SCREENS: Record<TabId, () => React.ReactElement> = {
  status: StatusScreen,
  incidents: IncidentScreen,
  oncall: OncallScreen,
  settings: SettingsScreen,
}

export default function App() {
  const [tab, setTab] = useState<TabId>('status')
  const ActiveScreen = SCREENS[tab]

  return (
    <div className="phone">
      <StatusBar />
      <ActiveScreen />
      <TabBar active={tab} onSelect={setTab} />
      <div className="homedot" />
    </div>
  )
}
