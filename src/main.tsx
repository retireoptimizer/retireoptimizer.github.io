// First: fixes the session's as-of year before any module that reads it loads.
import { asOfFromUrl } from './lib/asOfBoot'
import { startRolloverWatcher } from './lib/rollover'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/clarity.css'
import './components/charts/setup'
import App from './App.tsx'

startRolloverWatcher({ watchCalendar: asOfFromUrl === undefined })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
