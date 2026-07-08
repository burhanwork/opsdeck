import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { OpsProvider } from './store/OpsProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <OpsProvider>
        <App />
      </OpsProvider>
    </BrowserRouter>
  </StrictMode>,
)
