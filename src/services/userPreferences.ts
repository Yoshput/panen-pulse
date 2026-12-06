export type PreferredWeatherProvider = 'open-meteo' | 'bmkg';

export interface UserPreferences {
  weatherProvider: PreferredWeatherProvider;
  humidityAlertThreshold: number;
  reducedMotion: boolean;
}

const PREFS_STORAGE_KEY = 'panenpulse_user_prefs_v1';

const DEFAULT_PREFERENCES: UserPreferences = {
  weatherProvider: 'open-meteo',
  humidityAlertThreshold: 80,
  reducedMotion: false,
};

export function loadUserPreferences(): UserPreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFERENCES };
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      weatherProvider:
        parsed.weatherProvider === 'bmkg' ? 'bmkg' : 'open-meteo',
      humidityAlertThreshold:
        parsed.humidityAlertThreshold === 75 ||
        parsed.humidityAlertThreshold === 80 ||
        parsed.humidityAlertThreshold === 85
          ? parsed.humidityAlertThreshold
          : 80,
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function applyReducedMotionPreference(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  if (enabled) {
    document.documentElement.dataset.reduceMotion = 'true';
  } else {
    delete document.documentElement.dataset.reduceMotion;
  }
}

export function saveUserPreferences(
  patch: Partial<UserPreferences>
): UserPreferences {
  const next: UserPreferences = {
    ...loadUserPreferences(),
    ...patch,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  applyReducedMotionPreference(next.reducedMotion);
  return next;
}

export function resetLocalPreferencesCache(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(PREFS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  applyReducedMotionPreference(false);
}
