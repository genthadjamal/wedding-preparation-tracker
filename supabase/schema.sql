-- Skema Database Multi-Tenant Komersial (Supabase PostgreSQL)
-- Jalankan script ini di SQL Editor pada Dashboard Supabase Anda.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profil Pengguna (terhubung ke auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger otomatis membuat profil saat user baru mendaftar
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.email, '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. Workspace Pernikahan (Multi-Tenant)
CREATE TABLE IF NOT EXISTS weddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  groom_name TEXT NOT NULL,
  bride_name TEXT NOT NULL,
  wedding_date DATE NOT NULL,
  akad_time TEXT NOT NULL DEFAULT '08:00 WIB',
  reception_time TEXT NOT NULL DEFAULT '11:00 - 14:00 WIB',
  location TEXT NOT NULL,
  total_budget_target BIGINT NOT NULL DEFAULT 0,
  plan_tier TEXT NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro')),
  theme_color TEXT NOT NULL DEFAULT 'sage',
  invite_code TEXT UNIQUE NOT NULL DEFAULT upper(substr(md5(random()::text), 1, 8)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Anggota Workspace Pernikahan (2 Akun Pengantin / WO)
CREATE TABLE IF NOT EXISTS wedding_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'pria' CHECK (role IN ('pria', 'wanita', 'wo')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (wedding_id, user_id)
);

-- 4. Daftar Tugas & Timeline (Tasks)
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  phase TEXT NOT NULL CHECK (
    phase IN (
      'H-12 hingga H-9 Bulan',
      'H-8 hingga H-6 Bulan',
      'H-5 hingga H-3 Bulan',
      'H-2 hingga H-1 Bulan',
      'Minggu Terakhir & Hari-H'
    )
  ),
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Belum Mulai' CHECK (status IN ('Belum Mulai', 'Proses', 'Selesai')),
  priority TEXT NOT NULL DEFAULT 'Sedang' CHECK (priority IN ('Tinggi', 'Sedang', 'Rendah')),
  pic TEXT NOT NULL DEFAULT 'Bersama' CHECK (pic IN ('Pria', 'Wanita', 'Bersama', 'WO')),
  due_date DATE,
  notes TEXT DEFAULT '',
  updated_by TEXT CHECK (updated_by IN ('pria', 'wanita')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Manajemen Vendor (Vendors)
CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact_number TEXT NOT NULL DEFAULT '',
  social_link TEXT DEFAULT '',
  selected_package TEXT DEFAULT '',
  price_quote BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Riset' CHECK (
    status IN ('Riset', 'Survei/Tanya', 'Shortlist', 'Terpilih/Deal', 'Ditolak')
  ),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Anggaran & Pengeluaran (Budget Items)
CREATE TABLE IF NOT EXISTS budget_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  item_name TEXT NOT NULL,
  estimated_cost BIGINT NOT NULL DEFAULT 0,
  actual_cost BIGINT NOT NULL DEFAULT 0,
  paid_amount BIGINT NOT NULL DEFAULT 0,
  due_date DATE,
  payment_status TEXT NOT NULL DEFAULT 'Belum Bayar' CHECK (
    payment_status IN ('Belum Bayar', 'DP', 'Cicilan', 'Lunas')
  ),
  vendor_id UUID REFERENCES vendors(id) ON DELETE SET NULL,
  proof_url TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Daftar Tamu & RSVP (Guests)
CREATE TABLE IF NOT EXISTS guests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  "group" TEXT NOT NULL CHECK (
    "group" IN ('Keluarga Pria', 'Keluarga Wanita', 'Kantor', 'Teman Kuliah', 'VIP')
  ),
  pax INTEGER NOT NULL DEFAULT 1 CHECK (pax >= 1),
  invitation_type TEXT NOT NULL DEFAULT 'Digital' CHECK (invitation_type IN ('Digital', 'Cetak')),
  rsvp_status TEXT NOT NULL DEFAULT 'Menunggu' CHECK (
    rsvp_status IN ('Menunggu', 'Hadir', 'Tidak Hadir', 'Ragu')
  ),
  souvenir_received BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Dokumen KUA, Seserahan, & Panitia (Checklists Extra)
CREATE TABLE IF NOT EXISTS checklists_extra (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('kua', 'seserahan', 'panitia')),
  title TEXT NOT NULL,
  is_checked BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fungsi Helper Keamanan: Cek apakah user yang login adalah anggota wedding_id terkait
CREATE OR REPLACE FUNCTION public.is_wedding_member(target_wedding_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.wedding_members
    WHERE wedding_id = target_wedding_id
      AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Fungsi RPC untuk Onboarding: Buat workspace + daftarkan owner sekaligus
CREATE OR REPLACE FUNCTION public.create_wedding_workspace(
  p_groom_name TEXT,
  p_bride_name TEXT,
  p_wedding_date DATE,
  p_akad_time TEXT,
  p_reception_time TEXT,
  p_location TEXT,
  p_total_budget_target BIGINT,
  p_role TEXT DEFAULT 'pria'
)
RETURNS UUID AS $$
DECLARE
  v_wedding_id UUID;
BEGIN
  INSERT INTO public.weddings (
    owner_id, groom_name, bride_name, wedding_date,
    akad_time, reception_time, location, total_budget_target
  )
  VALUES (
    auth.uid(), p_groom_name, p_bride_name, p_wedding_date,
    p_akad_time, p_reception_time, p_location, p_total_budget_target
  )
  RETURNING id INTO v_wedding_id;

  INSERT INTO public.wedding_members (wedding_id, user_id, role)
  VALUES (v_wedding_id, auth.uid(), p_role);

  RETURN v_wedding_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fungsi RPC untuk Pasangan Bergabung via Kode Undangan
CREATE OR REPLACE FUNCTION public.join_wedding_by_code(
  p_invite_code TEXT,
  p_role TEXT DEFAULT 'wanita'
)
RETURNS UUID AS $$
DECLARE
  v_wedding_id UUID;
BEGIN
  SELECT id INTO v_wedding_id
  FROM public.weddings
  WHERE invite_code = upper(trim(p_invite_code))
  LIMIT 1;

  IF v_wedding_id IS NULL THEN
    RAISE EXCEPTION 'Kode undangan tidak ditemukan';
  END IF;

  INSERT INTO public.wedding_members (wedding_id, user_id, role)
  VALUES (v_wedding_id, auth.uid(), p_role)
  ON CONFLICT (wedding_id, user_id) DO NOTHING;

  RETURN v_wedding_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aktifkan Row Level Security (RLS) di semua tabel
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE wedding_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists_extra ENABLE ROW LEVEL SECURITY;

-- Policy RLS ketat per user & per workspace pernikahan
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Members can view wedding" ON weddings
  FOR SELECT TO authenticated USING (public.is_wedding_member(id) OR owner_id = auth.uid());
CREATE POLICY "Owner can insert wedding" ON weddings
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Members can update wedding" ON weddings
  FOR UPDATE TO authenticated USING (public.is_wedding_member(id)) WITH CHECK (public.is_wedding_member(id));

CREATE POLICY "Members can view wedding_members" ON wedding_members
  FOR SELECT TO authenticated USING (public.is_wedding_member(wedding_id) OR user_id = auth.uid());

CREATE POLICY "Members full access tasks" ON tasks
  FOR ALL TO authenticated
  USING (public.is_wedding_member(wedding_id))
  WITH CHECK (public.is_wedding_member(wedding_id));

CREATE POLICY "Members full access vendors" ON vendors
  FOR ALL TO authenticated
  USING (public.is_wedding_member(wedding_id))
  WITH CHECK (public.is_wedding_member(wedding_id));

CREATE POLICY "Members full access budget_items" ON budget_items
  FOR ALL TO authenticated
  USING (public.is_wedding_member(wedding_id))
  WITH CHECK (public.is_wedding_member(wedding_id));

CREATE POLICY "Members full access guests" ON guests
  FOR ALL TO authenticated
  USING (public.is_wedding_member(wedding_id))
  WITH CHECK (public.is_wedding_member(wedding_id));

CREATE POLICY "Members full access checklists_extra" ON checklists_extra
  FOR ALL TO authenticated
  USING (public.is_wedding_member(wedding_id))
  WITH CHECK (public.is_wedding_member(wedding_id));
