# 🚀 Panduan Deployment Go-SPO ke Supabase & Vercel

Panduan langkah-demi-langkah untuk memigrasikan database Go-SPO ke **Supabase** (Database, Auth, Storage) dan menghosting frontend ke **Vercel**.

---

## Bagian 1: Inisialisasi Database & Storage di Supabase

### 1. Buat Proyek Supabase Baru
1. Buka [Supabase Dashboard](https://supabase.com) dan masuk (atau daftar gratis).
2. Klik tombol **New Project** dan pilih Organisasi Anda.
3. Isi detail proyek:
   - **Name:** `Go-SPO RS Rubini`
   - **Database Password:** *(Simpan kata sandi ini dengan aman!)*
   - **Region:** `Singapore` (Rekomendasi region terdekat dari Indonesia).
4. Klik **Create new project** dan tunggu proses inisialisasi selesai (sekitar 1-2 menit).

### 2. Jalankan Migrasi Skema SQL
1. Di bilah navigasi kiri Supabase Dashboard, klik menu **SQL Editor**.
2. Klik **New query** (atau tombol `+ New Query`).
3. Buka file [schema.sql](file:///d:/GOSPO_RUBINI/schema.sql) di proyek lokal Anda, lalu salin seluruh kodenya.
4. Tempel (Paste) kode tersebut ke SQL Editor Supabase, lalu klik tombol **Run** di pojok kanan bawah.
5. Pastikan muncul pesan sukses: `Success. No rows returned.`
   * *Skrip ini akan otomatis membuat tabel `bidang`, `spo`, mengaktifkan Row Level Security (RLS), mengonfigurasi kebijakan akses (policies), dan mengisi data master 4 bidang.*

### 3. Buat Akun Administrator Baru
1. Pada menu navigasi kiri Supabase Dashboard, klik menu **Authentication** (ikon gembok).
2. Klik tombol **Add user** -> pilih **Create user**.
3. Masukkan detail akun admin baru:
   - **Email:** *(Misal: `admin@rubinikab.go.id`)*
   - **Password:** *(Masukkan kata sandi aman admin Anda)*
   - Centang **Auto-confirm user?** (agar admin tidak perlu melakukan aktivasi tautan email secara manual).
4. Klik **Save**. Akun admin Anda kini resmi dibuat di database Supabase!

### 4. Setup Supabase Storage (Tempat Berkas PDF)
1. Pada menu navigasi kiri Supabase Dashboard, klik menu **Storage** (ikon media).
2. Klik tombol **New bucket**.
3. Isi nama bucket secara presisi: `spo_files` (harus huruf kecil dan menggunakan underscore).
4. Pastikan opsi **Public** dinonaktifkan (**False** / tidak dicentang) karena berkas PDF SPO bersifat terlindungi.
5. Klik **Save**.
6. **Aktifkan Kebijakan Akses (RLS) Storage:**
   - Masuk kembali ke menu **SQL Editor** -> **New query**.
   - Cari bagian kode bernomor `3. Panduan Setup Supabase Storage` di dalam file [schema.sql](file:///d:/GOSPO_RUBINI/schema.sql) (yang ada di dalam blok komentar multi-line `/* ... */`).
   - Salin baris-baris perintah `CREATE POLICY` yang ada di dalam komentar tersebut:
     ```sql
     -- Izinkan admin untuk mengunggah berkas
     CREATE POLICY "Allow admin upload files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'spo_files');
     
     -- Izinkan admin untuk mengunduh/membaca berkas
     CREATE POLICY "Allow admin select files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'spo_files');
     
     -- Izinkan admin untuk memperbarui berkas
     CREATE POLICY "Allow admin update files" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'spo_files');
     
     -- Izinkan admin untuk menghapus berkas
     CREATE POLICY "Allow admin delete files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'spo_files');
     ```
   - Tempel ke SQL Editor dan klik **Run** untuk mengaktifkan izin unggah berkas PDF bagi Admin.

---

## Bagian 2: Konfigurasi Kunci API Lokal (Opsional untuk Tes Lokal)

Jika Anda ingin menghubungkan proyek lokal Anda langsung ke Supabase (sebelum dideploy ke Vercel):
1. Salin berkas [.env.example](file:///d:/GOSPO_RUBINI/.env.example) menjadi berkas baru bernama `.env`:
   ```bash
   Copy-Item -Path "d:\GOSPO_RUBINI\.env.example" -Destination "d:\GOSPO_RUBINI\.env"
   ```
2. Buka Supabase Dashboard, masuk ke menu **Project Settings** (ikon gerigi di kiri bawah) -> klik sub-menu **API**.
3. Salin nilai yang ada pada bagian:
   - **Project URL** (tempel ke `VITE_SUPABASE_URL` di berkas `.env`).
   - **API Keys** -> **anon / public** (tempel ke `VITE_SUPABASE_ANON_KEY` di berkas `.env`).
4. Jalankan `npm run dev` pada terminal lokal Anda. Aplikasi web akan secara otomatis mendeteksi kunci tersebut dan beralih dari mode *Mock* ke koneksi *Supabase Live* (dimulai dengan daftar dokumen kosong siap input!).

---

## Bagian 3: Hosting Frontend ke Vercel

Terdapat dua cara mudah untuk memposting web Anda ke Vercel:

### Metode A: Menghubungkan Repository GitHub (Sangat Direkomendasikan)
1. Unggah kode proyek Anda ke repository baru di **GitHub** (buat repository private jika Anda tidak ingin mengekspos kodenya).
2. Masuk ke [Vercel Dashboard](https://vercel.com) dan masuk menggunakan akun GitHub Anda.
3. Klik tombol **Add New** -> pilih **Project**.
4. Cari nama repository proyek `gospo-rubini` Anda lalu klik **Import**.
5. Di bagian **Configure Project**:
   - Biarkan **Framework Preset** terdeteksi sebagai **Vite**.
   - **Root Directory:** `./`
6. Buka bagian dropdown **Environment Variables** dan tambahkan dua variabel kunci dari Supabase:
   - **Key:** `VITE_SUPABASE_URL` | **Value:** *(Isi dengan URL Supabase Anda)*
   - **Key:** `VITE_SUPABASE_ANON_KEY` | **Value:** *(Isi dengan Anon Key Supabase Anda)*
7. Klik tombol **Deploy**.
8. Selesai! Vercel akan otomatis melakukan proses kompilasi (build) dan memberikan Anda domain website publik (misal: `gospo-rubini.vercel.app`). Setiap kali Anda melakukan update kode ke GitHub, Vercel akan otomatis memperbarui websitenya.

### Metode B: Menggunakan Vercel CLI (Instan via Terminal)
Jika Anda ingin mendeploy langsung dari komputer Anda tanpa mengunggah ke GitHub:
1. Jalankan perintah vercel melalui npx di dalam folder [GOSPO_RUBINI](file:///d:/GOSPO_RUBINI):
   ```bash
   npx vercel
   ```
2. Ikuti panduan interaktif di terminal:
   - *Set up and deploy?* `Y`
   - *Which scope?* Pilih akun Vercel Anda.
   - *Link to existing project?* `N`
   - *Project name?* `gospo-rubini`
   - *In which directory?* `./`
   - *Want to modify settings?* `N`
3. Setelah deployment pertama selesai, buka dashboard Vercel di browser Anda.
4. Masuk ke **Settings** proyek -> **Environment Variables**.
5. Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` seperti panduan di atas.
6. Jalankan perintah berikut di terminal lokal untuk merilis versi produksi akhir beserta variabel env:
   ```bash
   npx vercel --prod
   ```

Website Go-SPO Anda kini sudah online secara langsung dan terhubung dengan database Supabase yang kosong, siap diinput secara manual oleh Anda!
