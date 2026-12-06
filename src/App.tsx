import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuditDrawer } from './components/AuditDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { PageLoader } from './components/PageLoader';
import { Sidebar } from './components/Sidebar';
import { ThemeModal } from './components/ThemePanel';
import { AuditLogProvider } from './context/AuditLogContext';
import { ThemeProvider } from './context/ThemeContext';

const Overview = lazy(() =>
  import('./pages/Overview').then((m) => ({ default: m.Overview }))
);
const FootballAnalytics = lazy(() =>
  import('./pages/FootballAnalytics').then((m) => ({ default: m.FootballAnalytics }))
);
const CricketAnalytics = lazy(() =>
  import('./pages/CricketAnalytics').then((m) => ({ default: m.CricketAnalytics }))
);
const BasketballAnalytics = lazy(() =>
  import('./pages/BasketballAnalytics').then((m) => ({ default: m.BasketballAnalytics }))
);
const MatchPredictionLab = lazy(() =>
  import('./pages/MatchPredictionLab').then((m) => ({ default: m.MatchPredictionLab }))
);
const ProbabilitySimulator = lazy(() =>
  import('./pages/ProbabilitySimulator').then((m) => ({ default: m.ProbabilitySimulator }))
);
const PlayerStatistics = lazy(() =>
  import('./pages/PlayerStatistics').then((m) => ({ default: m.PlayerStatistics }))
);
const InteractiveDemo = lazy(() =>
  import('./pages/InteractiveDemo').then((m) => ({ default: m.InteractiveDemo }))
);
const Probability3DLab = lazy(() =>
  import('./pages/Probability3DLab').then((m) => ({ default: m.Probability3DLab }))
);
const ProbabilityVsReality = lazy(() =>
  import('./pages/ProbabilityVsReality').then((m) => ({ default: m.ProbabilityVsReality }))
);
const ProbabilityConcepts = lazy(() =>
  import('./pages/ProbabilityConcepts').then((m) => ({ default: m.ProbabilityConcepts }))
);
const AboutProject = lazy(() =>
  import('./pages/AboutProject').then((m) => ({ default: m.AboutProject }))
);

export const AppShell: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-theme-bg text-theme-text">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto focus:outline-none"
        >
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/football" element={<FootballAnalytics />} />
                <Route path="/cricket" element={<CricketAnalytics />} />
                <Route path="/basketball" element={<BasketballAnalytics />} />
                <Route path="/prediction-lab" element={<MatchPredictionLab />} />
                <Route path="/simulator" element={<ProbabilitySimulator />} />
                <Route path="/players" element={<PlayerStatistics />} />
                <Route path="/demo" element={<InteractiveDemo />} />
                <Route path="/3d-lab" element={<Probability3DLab />} />
                <Route path="/probability-vs-reality" element={<ProbabilityVsReality />} />
                <Route path="/concepts" element={<ProbabilityConcepts />} />
                <Route path="/about" element={<AboutProject />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <ThemeModal />
      <AuditDrawer />
    </div>
  );
};

export function App() {
  return (
    <AuditLogProvider>
      <ThemeProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </ThemeProvider>
    </AuditLogProvider>
  );
}

export default App;
