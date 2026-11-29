import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AuthProvider } from '@/hooks/AuthProvider';
import { PersistentAppChrome } from '@/components/layout/AppShell';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DiagnosisPage } from '@/pages/DiagnosisPage';
import { DiseasesPage } from '@/pages/DiseasesPage';
import { WeatherPage } from '@/pages/WeatherPage';
import { FarmsPage } from '@/pages/FarmsPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { InsightsPage } from '@/pages/InsightsPage';
import { SettingsPage } from '@/pages/SettingsPage';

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

function AnimatedRoutes() {
  const location = useLocation();
  const isChromeRoute = CHROME_PREFIXES.some(
    (prefix) =>
      location.pathname === prefix ||
      location.pathname.startsWith(`${prefix}/`)
  );

  if (!isChromeRoute) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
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
    );
  }

  return (
    <PersistentAppChrome>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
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
        </motion.div>
      </AnimatePresence>
    </PersistentAppChrome>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
