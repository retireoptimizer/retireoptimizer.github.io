import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/AppShell';
import InputsPage from './pages/InputsPage';
import Dashboard from './pages/Dashboard';
import Projections from './pages/Projections';
import TaxPlanning from './pages/TaxPlanning';
import MonteCarlo from './pages/MonteCarlo';
import HelpPage from './pages/HelpPage';

// Redesign lab (UX review round 2). Lazy so it never weighs on the main bundle.
const LabApp = lazy(() => import('./lab/LabApp'));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="help" element={<HelpPage />} />
        <Route path="lab/*" element={<Suspense fallback={null}><LabApp /></Suspense>} />
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/inputs" replace />} />
          <Route path="inputs" element={<InputsPage />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projections" element={<Projections />} />
          <Route path="taxes" element={<TaxPlanning />} />
          <Route path="montecarlo" element={<MonteCarlo />} />
          {/* Legacy URL redirects */}
          <Route path="personal" element={<Navigate to="/inputs" replace />} />
          <Route path="cash-flow" element={<Navigate to="/inputs" replace />} />
          <Route path="portfolio" element={<Navigate to="/inputs" replace />} />
          <Route path="strategy" element={<Navigate to="/inputs" replace />} />
          <Route path="income" element={<Navigate to="/inputs" replace />} />
          <Route path="expenses" element={<Navigate to="/inputs" replace />} />
          <Route path="scenarios" element={<Navigate to="/dashboard" replace />} />
          <Route path="compare" element={<Navigate to="/dashboard" replace />} />
          <Route path="withdrawal" element={<Navigate to="/inputs" replace />} />
          <Route path="roth" element={<Navigate to="/inputs" replace />} />
          <Route path="plan-health" element={<Navigate to="/dashboard" replace />} />
          <Route path="irmaa" element={<Navigate to="/taxes?tab=irmaa" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
