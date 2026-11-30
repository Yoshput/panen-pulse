import { lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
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

  if (!isChromeRoute) {
    return (
      <Suspense fallback={<RouteFallback />}>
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
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <PersistentAppChrome>
        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/diagnosis" element={<DiagnosisPage />} />
            <Route path="/diseases" element={<DiseasesPage />} />
            <Route path="/weather" element={<WeatherPage />} />
            <Route path="/farms" element={<FarmsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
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
