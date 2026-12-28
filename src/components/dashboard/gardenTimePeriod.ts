import { useEffect, useState } from 'react';

export type GardenTimePeriod = 'pagi' | 'siang' | 'sore' | 'malam';

export type GardenWeatherMood = 'cerah' | 'berawan' | 'hujan' | 'petir' | 'kabut';

export type GardenDemoMode =
  | 'auto'
  | 'pagi'
  | 'siang'
  | 'sore'
  | 'malam'
  | 'hujan'
  | 'petir';

export interface ResolvedGardenScene {
  period: GardenTimePeriod;
  weather: GardenWeatherMood;
  windSpeedKmh: number;
  isDarkScene: boolean;
  label: string;
}

export function resolveTimezoneForLongitude(
  longitude?: number
): string | undefined {
  if (typeof longitude !== 'number' || !Number.isFinite(longitude)) {
    return undefined;
  }
  if (longitude >= 125) return 'Asia/Jayapura';
  if (longitude >= 115) return 'Asia/Makassar';
  return 'Asia/Jakarta';
}

export function resolveGardenTimePeriod(
  date = new Date(),
  timeZone?: string
): GardenTimePeriod {
  let hour = date.getHours() + date.getMinutes() / 60;
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: 'numeric',
        hour12: false,
        timeZone,
      }).formatToParts(date);
      const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
      const rawMin = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
      const normalizedHour = rawHour === 24 ? 0 : rawHour;
      if (Number.isFinite(normalizedHour) && Number.isFinite(rawMin)) {
        hour = normalizedHour + rawMin / 60;
      }
    } catch {
      // Fall back to local browser time if timezone string is unsupported
    }
  }
  if (hour >= 5 && hour < 11) return 'pagi';
  if (hour >= 11 && hour < 15.5) return 'siang';
  if (hour >= 15.5 && hour < 18.25) return 'sore';
  return 'malam';
}

export function resolveGardenWeatherMood(
  conditionLabel = '',
  precipitationMm = 0
): GardenWeatherMood {
  const lower = conditionLabel.toLowerCase();
  if (lower.includes('petir') || lower.includes('badai')) return 'petir';
  if (
    lower.includes('hujan') ||
    lower.includes('gerimis') ||
    precipitationMm > 0.2
  ) {
    return 'hujan';
  }
  if (lower.includes('kabut') || lower.includes('asap')) return 'kabut';
  if (lower.includes('awan') || lower.includes('mendung')) return 'berawan';
  return 'cerah';
}

export function resolveGardenScene(
  demoMode: GardenDemoMode,
  realtimePeriod: GardenTimePeriod,
  liveConditionLabel = '',
  liveWindSpeedKmh = 8,
  livePrecipitationMm = 0
): ResolvedGardenScene {
  if (demoMode === 'pagi') {
    return {
      period: 'pagi',
      weather: 'cerah',
      windSpeedKmh: 7,
      isDarkScene: false,
      label: 'Pagi Cerah',
    };
  }
  if (demoMode === 'siang') {
    return {
      period: 'siang',
      weather: 'cerah',
      windSpeedKmh: 9,
      isDarkScene: false,
      label: 'Siang Cerah',
    };
  }
  if (demoMode === 'sore') {
    return {
      period: 'sore',
      weather: 'cerah',
      windSpeedKmh: 10,
      isDarkScene: true,
      label: 'Sore Sunset',
    };
  }
  if (demoMode === 'malam') {
    return {
      period: 'malam',
      weather: 'cerah',
      windSpeedKmh: 6,
      isDarkScene: true,
      label: 'Malam Tenang',
    };
  }
  if (demoMode === 'hujan') {
    return {
      period: 'sore',
      weather: 'hujan',
      windSpeedKmh: 16,
      isDarkScene: true,
      label: 'Mode Hujan',
    };
  }
  if (demoMode === 'petir') {
    return {
      period: 'malam',
      weather: 'petir',
      windSpeedKmh: 24,
      isDarkScene: true,
      label: 'Badai Petir',
    };
  }

  const weather = resolveGardenWeatherMood(
    liveConditionLabel,
    livePrecipitationMm
  );
  const isDarkScene =
    realtimePeriod === 'sore' ||
    realtimePeriod === 'malam' ||
    weather === 'hujan' ||
    weather === 'petir';

  return {
    period: realtimePeriod,
    weather,
    windSpeedKmh: liveWindSpeedKmh || 8,
    isDarkScene,
    label: 'Otomatis',
  };
}

export function useRealtimeGardenPeriod(timeZone?: string): GardenTimePeriod {
  const [period, setPeriod] = useState<GardenTimePeriod>(() =>
    resolveGardenTimePeriod(new Date(), timeZone)
  );

  useEffect(() => {
    const sync = () => setPeriod(resolveGardenTimePeriod(new Date(), timeZone));
    sync();
    const id = window.setInterval(sync, 60_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return period;
}
