import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { OverviewPage } from './pages/OverviewPage'
import { IncidentsPage } from './pages/IncidentsPage'
import { IncidentDetailPage } from './pages/IncidentDetailPage'
import { MonitorsPage } from './pages/MonitorsPage'
import { OnCallPage } from './pages/OnCallPage'
import { AlertsPage } from './pages/AlertsPage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import './theme.css'
import './styles/shell.css'
import './styles/components.css'
import './styles/pages.css'

export default function App() {
  const [range, setRange] = useState('Last 24h')

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <TopBar range={range} onRange={setRange} />
        <div className="content">
          <div className="content-wide">
            <Routes>
              <Route path="/" element={<OverviewPage range={range} />} />
              <Route path="/incidents" element={<IncidentsPage />} />
              <Route path="/incidents/:id" element={<IncidentDetailPage />} />
              <Route path="/monitors" element={<MonitorsPage />} />
              <Route path="/on-call" element={<OnCallPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  )
}
