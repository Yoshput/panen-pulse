-- ============================================================================
-- PANENPULSE — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Jalankan skrip ini di Supabase SQL Editor pada proyek baru Anda.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  default_location text default 'Lembang, Jawa Barat',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile when user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. FARMS
-- ----------------------------------------------------------------------------
create table if not exists public.farms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  location text not null check (char_length(trim(location)) between 1 and 160),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_farms_user_id on public.farms (user_id);

alter table public.farms enable row level security;

drop policy if exists "farms_select_own" on public.farms;
create policy "farms_select_own"
  on public.farms for select
  using (auth.uid() = user_id);

drop policy if exists "farms_insert_own" on public.farms;
create policy "farms_insert_own"
  on public.farms for insert
  with check (auth.uid() = user_id);

drop policy if exists "farms_update_own" on public.farms;
create policy "farms_update_own"
  on public.farms for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "farms_delete_own" on public.farms;
create policy "farms_delete_own"
  on public.farms for delete
  using (auth.uid() = user_id);

drop trigger if exists set_farms_updated_at on public.farms;
create trigger set_farms_updated_at
  before update on public.farms
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. MODEL_VERSIONS (Public read-only model registry)
-- ----------------------------------------------------------------------------
create table if not exists public.model_versions (
  id uuid primary key default gen_random_uuid(),
  version text not null unique,
  architecture text not null default 'MobileNetV3Small',
  input_size integer not null default 224,
  classes jsonb not null default '["Healthy","Early Blight","Late Blight","Bacterial Spot","Leaf Mold","Target Spot"]'::jsonb,
  test_accuracy numeric(5,4),
  macro_f1 numeric(5,4),
  model_size_mb numeric(6,2),
  notes text,
  is_active boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.model_versions enable row level security;

drop policy if exists "model_versions_public_read" on public.model_versions;
create policy "model_versions_public_read"
  on public.model_versions for select
  using (true);

-- ----------------------------------------------------------------------------
-- 4. DIAGNOSES
-- ----------------------------------------------------------------------------
create table if not exists public.diagnoses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  farm_id uuid references public.farms (id) on delete set null,
  model_version_id uuid references public.model_versions (id) on delete set null,
  model_version text not null,
  predicted_class text not null check (
    predicted_class in (
      'Healthy',
      'Early Blight',
      'Late Blight',
      'Bacterial Spot',
      'Leaf Mold',
      'Target Spot'
    )
  ),
  confidence numeric(5,4) not null check (confidence >= 0 and confidence <= 1),
  is_uncertain boolean not null default false,
  probabilities_json jsonb not null default '[]'::jsonb,
  inference_duration_ms integer,
  backend text check (backend in ('webgpu', 'wasm')),
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_diagnoses_user_created on public.diagnoses (user_id, created_at desc);
create index if not exists idx_diagnoses_farm_id on public.diagnoses (farm_id);
create index if not exists idx_diagnoses_class on public.diagnoses (predicted_class);

alter table public.diagnoses enable row level security;

drop policy if exists "diagnoses_select_own" on public.diagnoses;
create policy "diagnoses_select_own"
  on public.diagnoses for select
  using (auth.uid() = user_id);

drop policy if exists "diagnoses_insert_own" on public.diagnoses;
create policy "diagnoses_insert_own"
  on public.diagnoses for insert
  with check (
    auth.uid() = user_id
    and (
      farm_id is null
      or exists (
        select 1 from public.farms f
        where f.id = farm_id and f.user_id = auth.uid()
      )
    )
  );

drop policy if exists "diagnoses_delete_own" on public.diagnoses;
create policy "diagnoses_delete_own"
  on public.diagnoses for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. DIAGNOSIS_IMAGES
-- ----------------------------------------------------------------------------
create table if not exists public.diagnosis_images (
  id uuid primary key default gen_random_uuid(),
  diagnosis_id uuid not null references public.diagnoses (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  storage_path text not null,
  file_name text,
  mime_type text check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes integer check (file_size_bytes > 0 and file_size_bytes <= 10485760),
  width integer,
  height integer,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_diagnosis_images_diagnosis_id on public.diagnosis_images (diagnosis_id);
create index if not exists idx_diagnosis_images_user_id on public.diagnosis_images (user_id);

alter table public.diagnosis_images enable row level security;

drop policy if exists "diagnosis_images_select_own" on public.diagnosis_images;
create policy "diagnosis_images_select_own"
  on public.diagnosis_images for select
  using (auth.uid() = user_id);

drop policy if exists "diagnosis_images_insert_own" on public.diagnosis_images;
create policy "diagnosis_images_insert_own"
  on public.diagnosis_images for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.diagnoses d
      where d.id = diagnosis_id and d.user_id = auth.uid()
    )
  );

drop policy if exists "diagnosis_images_delete_own" on public.diagnosis_images;
create policy "diagnosis_images_delete_own"
  on public.diagnosis_images for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. WEATHER_RECORDS
-- ----------------------------------------------------------------------------
create table if not exists public.weather_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  farm_id uuid references public.farms (id) on delete set null,
  location_name text not null,
  latitude numeric(8,5) not null,
  longitude numeric(8,5) not null,
  temperature_c numeric(5,2) not null,
  relative_humidity numeric(5,2) not null,
  precipitation_mm numeric(6,2) not null default 0,
  wind_speed_kmh numeric(6,2) not null default 0,
  condition_label text not null,
  source text not null,
  data_type text not null default 'current_observation',
  observed_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_weather_records_user_created on public.weather_records (user_id, created_at desc);

alter table public.weather_records enable row level security;

drop policy if exists "weather_records_select_own" on public.weather_records;
create policy "weather_records_select_own"
  on public.weather_records for select
  using (auth.uid() = user_id);

drop policy if exists "weather_records_insert_own" on public.weather_records;
create policy "weather_records_insert_own"
  on public.weather_records for insert
  with check (auth.uid() = user_id);

drop policy if exists "weather_records_delete_own" on public.weather_records;
create policy "weather_records_delete_own"
  on public.weather_records for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 7. RECOMMENDATIONS (Public read-only agricultural reference)
-- ----------------------------------------------------------------------------
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  disease_class text not null unique check (
    disease_class in (
      'Healthy',
      'Early Blight',
      'Late Blight',
      'Bacterial Spot',
      'Leaf Mold',
      'Target Spot'
    )
  ),
  title text not null,
  summary text not null,
  prevention_steps jsonb not null default '[]'::jsonb,
  management_steps jsonb not null default '[]'::jsonb,
  reference_source text not null,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.recommendations enable row level security;

drop policy if exists "recommendations_public_read" on public.recommendations;
create policy "recommendations_public_read"
  on public.recommendations for select
  using (true);

-- ----------------------------------------------------------------------------
-- 8. PRIVATE STORAGE BUCKET FOR LEAF IMAGES
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'leaf-images',
  'leaf-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "leaf_images_select_own" on storage.objects;
create policy "leaf_images_select_own"
  on storage.objects for select
  using (
    bucket_id = 'leaf-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "leaf_images_insert_own" on storage.objects;
create policy "leaf_images_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'leaf-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "leaf_images_delete_own" on storage.objects;
create policy "leaf_images_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'leaf-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ----------------------------------------------------------------------------
-- 9. SEED CREDIBLE RECOMMENDATIONS (6 TARGET CLASSES)
-- ----------------------------------------------------------------------------
insert into public.recommendations (disease_class, title, summary, prevention_steps, management_steps, reference_source)
values
  (
    'Healthy',
    'Daun Tomat Sehat',
    'Daun tampak hijau merata tanpa bercak nekrotik, lesi basah, atau lapisan spora jamur.',
    '["Pertahankan jarak tanam yang cukup untuk sirkulasi udara.","Siram pada pangkal batang di pagi hari agar daun tidak basah terlalu lama.","Lakukan pemantauan rutin setiap 2-3 hari."]'::jsonb,
    '["Tidak diperlukan tindakan pengendalian penyakit.","Lanjutkan pemupukan berimbang dan sanitasi gulma di sekitar bedengan."]'::jsonb,
    'Balai Penelitian Tanaman Sayuran (Balitsa), Kementan RI'
  ),
  (
    'Early Blight',
    'Bercak Kering (Alternaria solani)',
    'Penyakit jamur yang umumnya menyerang daun tua dengan pola bercak bercincin konsentris.',
    '["Gunakan mulsa plastik atau jerami untuk mengurangi percikan spora dari tanah.","Lakukan rotasi tanaman non-Solanaceae minimal 2-3 musim.","Pangkas daun bawah yang menyentuh tanah."]'::jsonb,
    '["Petik dan musnahkan daun yang terinfeksi berat di luar area kebun.","Hindari penyiraman dari atas tajuk (overhead irrigation).","Konsultasikan penggunaan fungisida berlabel resmi dengan penyuluh pertanian."]'::jsonb,
    'Cornell University Vegetable MD Online & UC IPM'
  ),
  (
    'Late Blight',
    'Hawar Daun (Phytophthora infestans)',
    'Penyakit oomycete agresif yang merusak daun dan buah pada kondisi sejuk dan lembap.',
    '["Gunakan varietas toleran jika tersedia dan bibit bebas penyakit.","Pastikan drainase bedengan lancar dan jarak tanam tidak terlalu rapat.","Pantau prakiraan cuaca lembap untuk kewaspadaan dini."]'::jsonb,
    '["Segera isolasi dan buang bagian tanaman bergejala agar tidak menular.","Jangan mengomposkan sisa tanaman yang terkena hawar daun.","Segera hubungi penyuluh pertanian setempat untuk pengendalian tepat sasaran."]'::jsonb,
    'Cornell University Vegetable MD Online & Balitsa Kementan RI'
  ),
  (
    'Bacterial Spot',
    'Bercak Bakteri (Xanthomonas spp.)',
    'Infeksi bakteri yang menyebabkan bercak kecil berair pada daun.',
    '["Gunakan benih bersertifikat dan bebas patogen.","Hindari menyentuh atau memangkas tanaman saat dedaunan basah.","Bersihkan peralatan pangkas antar blok tanaman."]'::jsonb,
    '["Singkirkan tanaman muda yang terinfeksi parah sejak awal.","Kurangi irigasi percik dan perbaiki aliran udara antar baris.","Konsultasikan penggunaan bakterisida berbahan dasar tembaga sesuai anjuran PPL."]'::jsonb,
    'UC IPM (University of California)'
  ),
  (
    'Leaf Mold',
    'Jamur Daun (Passalora fulva)',
    'Penyakit jamur yang muncul pada lingkungan sangat lembap atau greenhouse dengan ventilasi kurang.',
    '["Tingkatkan ventilasi greenhouse atau lakukan perompesan daun tua secara teratur.","Jaga kelembapan ruang tanam dan hindari penyiraman sore hari."]'::jsonb,
    '["Buang daun terinfeksi ke dalam kantong tertutup agar spora tidak beterbangan.","Atur ulang jarak dan sirkulasi udara di sekitar tanaman."]'::jsonb,
    'University of Minnesota Extension'
  ),
  (
    'Target Spot',
    'Bercak Target (Corynespora cassiicola)',
    'Penyakit jamur dengan bercak cokelat dan lingkaran konsentris halus pada kanopi tengah-bawah.',
    '["Lakukan sanitasi sisa tanaman pascapanen dan rotasi tanaman.","Jaga jarak tanam dan pangkas tunas air berlebih untuk memperbaiki aliran udara."]'::jsonb,
    '["Buang daun bergejala berat dan perbaiki drainase.","Konsultasikan pemilihan fungisida yang sesuai dengan penyuluh pertanian."]'::jsonb,
    'UF/IFAS Extension, University of Florida'
  )
on conflict (disease_class) do update
set title = excluded.title,
    summary = excluded.summary,
    prevention_steps = excluded.prevention_steps,
    management_steps = excluded.management_steps,
    reference_source = excluded.reference_source;
