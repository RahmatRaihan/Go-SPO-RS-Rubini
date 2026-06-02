-- SQL Schema for Go-SPO (Sistem Rekapitulasi Standar Pelayanan Operasional)
-- RS Rubini Kabupaten Mempawah
-- Jalankan skrip ini di SQL Editor Supabase Anda.

-- 1. Buat Tabel Bidang
CREATE TABLE public.bidang (
    id SERIAL PRIMARY KEY,
    kode VARCHAR(10) UNIQUE NOT NULL,
    nama VARCHAR(100) NOT NULL
);

-- Aktifkan Row Level Security (RLS) untuk bidang
ALTER TABLE public.bidang ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses (Policies) untuk bidang
CREATE POLICY "Allow public read access on bidang" 
ON public.bidang FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated admin full access on bidang" 
ON public.bidang FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Seed Data Awal untuk bidang
INSERT INTO public.bidang (kode, nama) VALUES
('YANMED', 'Bidang Pelayanan'),
('PENUNJANG', 'Bidang Penunjang'),
('DALMUTU', 'Bidang Pengendalian'),
('SEKRET', 'Sekretariat')
ON CONFLICT (kode) DO NOTHING;


-- 2. Buat Tabel SPO
CREATE TABLE public.spo (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nomor_spo VARCHAR(50) UNIQUE NOT NULL,
    nama_spo VARCHAR(255) NOT NULL,
    bidang_id INTEGER REFERENCES public.bidang(id) ON DELETE RESTRICT,
    parent_spo_id UUID REFERENCES public.spo(id) ON DELETE SET NULL,
    tanggal_terbit DATE NOT NULL,
    tahun INTEGER NOT NULL,
    tipe VARCHAR(10) CHECK (tipe IN ('baru', 'revisi')) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('aktif', 'tidak_aktif')) DEFAULT 'aktif' NOT NULL,
    file_url TEXT NOT NULL,
    file_nama VARCHAR(255) NOT NULL,
    is_downloadable BOOLEAN DEFAULT FALSE NOT NULL,
    keterangan TEXT,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Aktifkan Row Level Security (RLS) untuk spo
ALTER TABLE public.spo ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses (Policies) untuk spo
-- Publik hanya dapat membaca SPO yang aktif
CREATE POLICY "Allow public read active SPO" 
ON public.spo FOR SELECT 
TO anon, authenticated
USING (status = 'aktif');

-- Admin (authenticated) dapat membaca semua SPO (termasuk yang tidak aktif)
CREATE POLICY "Allow admin read all SPO" 
ON public.spo FOR SELECT 
TO authenticated
USING (true);

-- Admin (authenticated) memiliki akses CRUD penuh
CREATE POLICY "Allow admin insert SPO" 
ON public.spo FOR INSERT 
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow admin update SPO" 
ON public.spo FOR UPDATE 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow admin delete SPO" 
ON public.spo FOR DELETE 
TO authenticated
USING (true);


-- 3. Panduan Setup Supabase Storage (Buklet PDF)
-- Buat bucket baru bernama "spo_files" melalui Supabase Storage Dashboard:
--   - Nama Bucket: spo_files
--   - Public: False (Private bucket untuk perlindungan file)
--
-- Jalankan RLS Policies berikut untuk bucket "spo_files" melalui SQL Editor:
/*
-- Izinkan admin untuk mengunggah berkas
CREATE POLICY "Allow admin upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'spo_files');

-- Izinkan admin untuk mengunduh/membaca berkas
CREATE POLICY "Allow admin select files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'spo_files');

-- Izinkan admin untuk memperbarui berkas
CREATE POLICY "Allow admin update files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'spo_files');

-- Izinkan admin untuk menghapus berkas
CREATE POLICY "Allow admin delete files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'spo_files');

-- Izinkan publik membaca berkas jika is_downloadable = true
-- Catatan: Untuk keamanan maksimum, berkas diunduh via Signed URL yang dibuat oleh backend/frontend dengan masa berlaku singkat.
*/
