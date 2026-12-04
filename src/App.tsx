import { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider } from '@/hooks/AuthProvider';
import { LandingPage } from '@/pages/LandingPage';

const PersistentAppChrome = lazy(() =>
  import('@/components/layout/AppShell').then((m) => ({
    default: m.PersistentAppChrome,
  }))
);
const AuthPage = lazy(() =>
  import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const DiagnosisPage = lazy(() =>
  import('@/pages/DiagnosisPage').then((m) => ({ default: m.DiagnosisPage }))
);
const DiseasesPage = lazy(() =>
  import('@/pages/DiseasesPage').then((m) => ({ default: m.DiseasesPage }))
);
const EducationPage = lazy(() =>
  import('@/pages/EducationPage').then((m) => ({ default: m.EducationPage }))
);
const WeatherPage = lazy(() =>
  import('@/pages/WeatherPage').then((m) => ({ default: m.WeatherPage }))
);
const FarmsPage = lazy(() =>
  import('@/pages/FarmsPage').then((m) => ({ default: m.FarmsPage }))
);
const HistoryPage = lazy(() =>
  import('@/pages/HistoryPage').then((m) => ({ default: m.HistoryPage }))
);
const InsightsPage = lazy(() =>
  import('@/pages/InsightsPage').then((m) => ({ default: m.InsightsPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const CHROME_PREFIXES = [
  '/dashboard',
  '/diagnosis',
  '/diseases',
  '/education',
  '/weather',
  '/farms',
  '/history',
  '/insights',
  '/settings',
];

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#F3F4F1]">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#174C38] border-t-transparent" />
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const isChromeRoute = CHROME_PREFIXES.some(
    (prefix) =>
      location.pathname === prefix ||
      location.pathname.startsWith(`${prefix}/`)
  );

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  if (!isChromeRoute) {
    const isLanding = location.pathname === '/';
    return (
      <Suspense fallback={<RouteFallback />}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={isLanding ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={isLanding ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={isLanding ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={
              isLanding
                ? { duration: 0.18, ease: 'easeOut' }
                : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <Routes location={location}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route
                path="/forgot-password"
                element={<AuthPage mode="forgot" />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <PersistentAppChrome>
        <Suspense fallback={<RouteFallback />}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12, scale: 0.994 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.996 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="w-full min-w-0 overflow-x-clip"
            >
              <Routes location={location}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/diagnosis" element={<DiagnosisPage />} />
                <Route path="/diseases" element={<DiseasesPage />} />
                <Route path="/education" element={<EducationPage />} />
                <Route path="/weather" element={<WeatherPage />} />
                <Route path="/farms" element={<FarmsPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/insights" element={<InsightsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </PersistentAppChrome>
    </Suspense>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
