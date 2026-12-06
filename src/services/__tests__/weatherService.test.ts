import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  assessEnvironmentalDiseaseRisk,
  fetchOpenMeteoWeather,
  geocodeLocation,
} from '@/services/weatherService';

describe('weatherService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('assesses low disease risk in dry moderate conditions', () => {
    const risk = assessEnvironmentalDiseaseRisk(26, 55, 0);
    expect(risk.level).toBe('rendah');
    expect(risk.factors.length).toBe(1);
  });

  it('assesses high disease risk in cool humid weather (Phytophthora range)', () => {
    const risk = assessEnvironmentalDiseaseRisk(19, 88, 2.4);
    expect(risk.level).toBe('tinggi');
    expect(risk.factors.some((f) => f.includes('88%'))).toBe(true);
    expect(risk.factors.some((f) => f.includes('Phytophthora'))).toBe(true);
  });

  it('assesses medium disease risk when warm and moderately humid without heavy rain', () => {
    const risk = assessEnvironmentalDiseaseRisk(27, 78, 0);
    expect(risk.level).toBe('sedang');
  });

  it('maps Open-Meteo response cleanly into WeatherSnapshot', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          current: {
            time: '2026-12-03T10:00',
            temperature_2m: 22.4,
            relative_humidity_2m: 81,
            precipitation: 0,
            wind_speed_10m: 9.5,
            weather_code: 2,
          },
          hourly: {
            time: [new Date(Date.now() + 3600_000).toISOString()],
            temperature_2m: [23.1],
            relative_humidity_2m: [79],
            precipitation: [0],
          },
        }),
      })
    );

    const snap = await fetchOpenMeteoWeather(-6.81, 107.61, 'Lembang');
    expect(snap.locationName).toBe('Lembang');
    expect(snap.current.temperatureC).toBe(22.4);
    expect(snap.current.conditionLabel).toBe('Cerah Berawan');
    expect(snap.current.source).toBe('Open-Meteo');
    expect(snap.hourlyForecast).toHaveLength(1);
  });

  it('returns geocoded matches and falls back gracefully on short queries', async () => {
    expect(await geocodeLocation('a')).toEqual([]);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            {
              name: 'Batu',
              admin1: 'Jawa Timur',
              country: 'Indonesia',
              latitude: -7.87,
              longitude: 112.52,
            },
          ],
        }),
      })
    );

    const hits = await geocodeLocation('Batu');
    expect(hits).toHaveLength(1);
    expect(hits[0]?.displayName).toBe('Batu, Jawa Timur, Indonesia');
  });

  it('resolves multi-word Indonesian farm locations without commas via city token fallback', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            {
              name: 'Purwokerto',
              admin1: 'Jawa Tengah',
              country: 'Indonesia',
              latitude: -7.4214,
              longitude: 109.2344,
            },
          ],
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const hits = await geocodeLocation('Purwokerto Karangklesem');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(hits).toHaveLength(1);
    expect(hits[0]?.displayName).toBe('Purwokerto, Jawa Tengah, Indonesia');
  });
});
