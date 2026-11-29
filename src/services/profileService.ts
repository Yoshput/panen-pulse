import { supabase } from '@/services/supabase';
import type { UserProfile, WeatherSnapshot } from '@/types/domain';

interface ProfileRow {
  id: string;
  full_name: string | null;
  default_location: string | null;
  created_at: string;
  updated_at: string;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('farmer_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const row = data as ProfileRow;
  return {
    id: row.id,
    fullName: row.full_name ?? '',
    defaultLocation: row.default_location ?? 'Lembang, Jawa Barat',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function upsertUserProfile(
  userId: string,
  input: { fullName: string; defaultLocation: string }
): Promise<UserProfile> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');

  const { data, error } = await supabase
    .from('farmer_profiles')
    .upsert({
      id: userId,
      full_name: input.fullName.trim(),
      default_location: input.defaultLocation.trim(),
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  const row = data as ProfileRow;
  return {
    id: row.id,
    fullName: row.full_name ?? '',
    defaultLocation: row.default_location ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function saveWeatherRecord(
  snapshot: WeatherSnapshot,
  farmId?: string | null
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');

  const { error } = await supabase.from('weather_records').insert({
    farm_id: farmId || null,
    location_name: snapshot.locationName,
    latitude: snapshot.latitude,
    longitude: snapshot.longitude,
    temperature_c: snapshot.current.temperatureC,
    relative_humidity: snapshot.current.relativeHumidity,
    precipitation_mm: snapshot.current.precipitationMm,
    wind_speed_kmh: snapshot.current.windSpeedKmh,
    condition_label: snapshot.current.conditionLabel,
    source: snapshot.current.source,
    data_type: snapshot.current.dataType,
    observed_at: snapshot.current.observedAt,
  });

  if (error) throw new Error(error.message);
}
