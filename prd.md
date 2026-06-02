# 📋 Product Requirements Document (PRD)
## Go-SPO — Sistem Rekapitulasi Standar Pelayanan Operasional
### RS Rubini Kabupaten Mempawah

---

## 1. Ringkasan Eksekutif

**Go-SPO** adalah aplikasi web berbasis React.js yang dirancang untuk mengelola, merekap, dan memantau dokumen Standar Pelayanan Operasional (SPO) di Rumah Sakit Rubini Kabupaten Mempawah. Sistem ini memungkinkan Admin untuk menginput dan mengelola data SPO secara terpusat, sementara publik/staf dapat mengakses dan melihat daftar SPO tanpa perlu login.

| Atribut | Detail |
|---|---|
| **Nama Produk** | Go-SPO |
| **Institusi** | RS Rubini Kabupaten Mempawah |
| **Tipe Aplikasi** | Web Application |
| **Frontend** | React.js → Deploy: Vercel |
| **Database** | PostgreSQL → Host: Supabase |
| **File Storage** | Supabase Storage (PDF) |
| **Target Rilis** | TBD |

---

## 2. Latar Belakang & Tujuan

### 2.1 Latar Belakang
RS Rubini sebagai rumah sakit pemerintah daerah memiliki banyak dokumen SPO yang tersebar di berbagai bidang. Saat ini pengelolaan SPO masih dilakukan secara manual (dokumen fisik/spreadsheet), sehingga menyulitkan pencarian, pembaruan, dan pemantauan status SPO secara real-time.

### 2.2 Tujuan Produk
1. Menyediakan pusat data SPO yang terdigitalisasi dan mudah diakses.
2. Mempermudah Admin dalam menginput, mengedit, dan mengelola dokumen SPO beserta file PDF-nya.
3. Memberikan visibilitas kepada publik/staf RS terhadap SPO yang berlaku.
4. Menghasilkan rekapitulasi dan laporan statistik SPO secara otomatis.
5. Mendukung tata kelola dokumen yang baik sesuai standar akreditasi rumah sakit.

---

## 3. Pengguna & Peran (User Roles)

### 3.1 Admin
- **Siapa:** Petugas/staf yang ditugaskan mengelola dokumen SPO (misal: Bagian Sekretariat atau TU RS Rubini).
- **Akses:** Login dengan Username & Password.
- **Kemampuan:** CRUD penuh (Create, Read, Update, Delete) terhadap semua data SPO, manajemen file PDF, pengaturan akses unduhan publik.

### 3.2 User / Publik (Viewer)
- **Siapa:** Staf RS, manajemen, atau masyarakat umum yang ingin melihat daftar SPO.
- **Akses:** Tanpa login (akses publik).
- **Kemampuan:** Melihat daftar & detail SPO, mencari/memfilter SPO, mengunduh file PDF SPO yang diizinkan Admin.

---

## 4. Ruang Lingkup (Scope)

### 4.1 Dalam Scope (In-Scope)
- Autentikasi Admin (login/logout).
- Manajemen data SPO (CRUD) oleh Admin.
- Upload & manajemen file PDF per SPO.
- Pengaturan akses unduhan publik per dokumen SPO.
- Halaman publik: daftar, pencarian, filter, dan detail SPO.
- Dashboard statistik visual (Admin).
- Rekapitulasi tabel dengan fitur export (Excel & PDF).
- Sistem lifecycle/status SPO sederhana.

### 4.2 Di Luar Scope (Out-of-Scope) — Versi 1.0
- Notifikasi email/SMS otomatis.
- Sistem approval/workflow multi-level (misal: Kepala Bidang harus menyetujui SPO).
- Mobile app (Android/iOS native).
- Integrasi dengan sistem SIMRS atau aplikasi lain.
- Multi-rumah sakit / multi-tenant.
- Manajemen User publik (registrasi akun viewer).

---

## 5. Arsitektur Teknis

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│              React.js (Vite) + Tailwind CSS                 │
│                   Deploy: Vercel                            │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTPS / REST API
┌───────────────────────▼─────────────────────────────────────┐
│                       SUPABASE                              │
│  ┌─────────────────┐  ┌───────────────┐  ┌───────────────┐ │
│  │  Auth (Admin)   │  │  PostgreSQL   │  │    Storage    │ │
│  │  (Email+Pass)   │  │   Database    │  │  (File PDF)   │ │
│  └─────────────────┘  └───────────────┘  └───────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 5.1 Tech Stack Detail

| Layer | Teknologi | Keterangan |
|---|---|---|
| Frontend Framework | React.js (Vite) | SPA, modern build tool |
| Styling | Tailwind CSS | Utility-first CSS |
| UI Components | shadcn/ui atau Ant Design | Komponen siap pakai |
| Routing | React Router v6 | Client-side routing |
| State Management | React Context / Zustand | Manajemen state ringan |
| HTTP Client | Supabase JS Client | Langsung ke Supabase |
| Charts | Recharts | Visualisasi dashboard |
| Export Excel | SheetJS (xlsx) | Export tabel ke .xlsx |
| Export PDF Laporan | jsPDF + autoTable | Export laporan ke PDF |
| Database | PostgreSQL (Supabase) | Relational DB gratis |
| Auth | Supabase Auth | JWT-based auth |
| File Storage | Supabase Storage | Penyimpanan file PDF |
| Deploy Frontend | Vercel | Gratis, CI/CD otomatis |
| Deploy Backend | Supabase (managed) | Serverless, gratis tier |

---

## 6. Model Data (Database Schema)

### 6.1 Tabel: `admins`
Dikelola oleh Supabase Auth (tabel `auth.users`) + tabel ekstensi.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID (PK) | Auto-generated (Supabase Auth) |
| `email` | VARCHAR | Email login admin |
| `nama_lengkap` | VARCHAR | Nama tampil admin |
| `created_at` | TIMESTAMP | Waktu akun dibuat |

### 6.2 Tabel: `bidang`
Master data bidang di RS Rubini.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | SERIAL (PK) | Auto-increment |
| `kode` | VARCHAR(10) | Kode unik bidang |
| `nama` | VARCHAR(100) | Nama bidang |

**Data Awal (Seed):**
| Kode | Nama Bidang |
|---|---|
| `YANMED` | Bidang Pelayanan |
| `PENUNJANG` | Bidang Penunjang |
| `DALMUTU` | Bidang Pengendalian |
| `SEKRET` | Sekretariat |

### 6.3 Tabel: `spo` ⭐ (Tabel Utama)

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID (PK) | Auto-generated |
| `nomor_spo` | VARCHAR(50) | Nomor unik SPO, misal: "SPO/YANMED/001/2024" |
| `nama_spo` | VARCHAR(255) | Nama/judul SPO |
| `bidang_id` | INTEGER (FK) | Relasi ke tabel `bidang` |
| `tanggal_terbit` | DATE | Tanggal dokumen diterbitkan |
| `tahun` | INTEGER | Tahun terbit (generated dari `tanggal_terbit`) |
| `tipe` | ENUM | `'baru'` atau `'revisi'` |
| `status` | ENUM | `'aktif'` atau `'tidak_aktif'` |
| `file_url` | TEXT | URL file PDF di Supabase Storage |
| `file_nama` | VARCHAR(255) | Nama file asli PDF |
| `is_downloadable` | BOOLEAN | Default: `false`. Jika `true`, publik bisa unduh |
| `keterangan` | TEXT | Catatan tambahan (opsional) |
| `created_by` | UUID (FK) | Admin yang menginput |
| `created_at` | TIMESTAMP | Waktu data dibuat |
| `updated_at` | TIMESTAMP | Waktu data terakhir diupdate |

### 6.4 Relasi Antar Tabel
```
admins (auth.users)
    │
    │ created_by
    ▼
  spo ──── bidang_id ──── bidang
```

---

## 7. Rekomendasi Lifecycle / Status SPO

Karena RS Rubini membutuhkan pengelolaan yang sederhana namun terstruktur, berikut rekomendasi lifecycle SPO untuk versi 1.0:

```
INPUT DATA
    │
    ▼
[AKTIF] ──── Admin menonaktifkan ────► [TIDAK AKTIF]
    │                                        │
    │ (field: tipe = 'revisi')               │
    ▼                                        │
Input SPO Revisi Baru                   Arsip/historis
(nomor SPO baru, tipe = revisi)         tetap tersimpan
```

**Penjelasan:**
- **Aktif**: SPO berlaku dan tampil di daftar publik.
- **Tidak Aktif**: SPO dicabut/tidak berlaku, disembunyikan dari publik tetapi data tetap tersimpan sebagai arsip historis.
- Ketika ada **revisi**, Admin tidak menghapus SPO lama, melainkan membuat entri baru dengan `tipe = 'revisi'` dan menonaktifkan SPO versi lama — menjaga jejak audit (audit trail).

---

## 8. Fitur & Kebutuhan Fungsional

### 8.1 Modul Autentikasi (Admin)

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| AUTH-01 | Halaman Login | Form login dengan email & password via Supabase Auth | P0 |
| AUTH-02 | Logout | Admin dapat keluar dari sesi | P0 |
| AUTH-03 | Proteksi Rute | Halaman admin tidak bisa diakses tanpa login | P0 |
| AUTH-04 | Lupa Password | Reset password via email (Supabase built-in) | P1 |

### 8.2 Modul Manajemen SPO (Admin)

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| SPO-01 | Tambah SPO | Form input data SPO lengkap + upload file PDF | P0 |
| SPO-02 | Lihat Daftar SPO | Tabel semua SPO dengan filter & pencarian | P0 |
| SPO-03 | Edit SPO | Ubah data SPO yang sudah ada | P0 |
| SPO-04 | Nonaktifkan SPO | Ubah status SPO menjadi "Tidak Aktif" | P0 |
| SPO-05 | Hapus SPO | Hapus permanen data SPO (soft-delete direkomendasikan) | P1 |
| SPO-06 | Ganti File PDF | Upload file PDF baru untuk mengganti yang lama | P0 |
| SPO-07 | Toggle Akses Unduh | Atur apakah PDF bisa diunduh publik atau tidak | P0 |
| SPO-08 | Preview PDF | Pratinjau file PDF langsung di browser | P1 |

**Detail Form Tambah/Edit SPO:**
```
┌─────────────────────────────────────────────┐
│  Nomor SPO          [________________________]│
│  Nama SPO           [________________________]│
│  Bidang             [Pilih Bidang ▼         ]│
│  Tanggal Terbit     [  DD / MM / YYYY       ]│
│  Tipe               ○ Baru  ○ Revisi         │
│  Status             ○ Aktif ○ Tidak Aktif    │
│  Keterangan         [________________________]│
│                     [________________________]│
│  File PDF           [📁 Pilih File PDF      ]│
│  Bisa Diunduh Publik [ ] Ya                  │
│                                              │
│           [Batal]    [💾 Simpan]             │
└─────────────────────────────────────────────┘
```

### 8.3 Modul Dashboard (Admin)

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| DASH-01 | Kartu Ringkasan | Total SPO aktif, SPO per bidang, SPO tahun ini | P0 |
| DASH-02 | Grafik Per Bidang | Bar chart: jumlah SPO per bidang | P0 |
| DASH-03 | Grafik Per Tahun | Line/bar chart: tren jumlah SPO per tahun | P0 |
| DASH-04 | Grafik Baru vs Revisi | Pie/donut chart: persentase SPO baru vs revisi | P1 |
| DASH-05 | SPO Terbaru | Daftar 5-10 SPO yang terakhir ditambahkan | P1 |

**Tampilan Dashboard (Wireframe Konsep):**
```
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│Total SPO │  │Bidang    │  │Bidang    │  │Bidang    │
│  152     │  │Pelayanan │  │Penunjang │  │Pengendalian│
│          │  │  48 SPO  │  │  35 SPO  │  │  42 SPO  │
└──────────┘  └──────────┘  └──────────┘  └──────────┘

 [📊 SPO per Bidang]      [📈 Tren per Tahun]
 ┌──────────────────┐     ┌──────────────────┐
 │  Bar Chart       │     │  Line Chart      │
 │                  │     │                  │
 └──────────────────┘     └──────────────────┘

 [🍩 Baru vs Revisi]
 ┌──────────────────┐
 │  Donut Chart     │
 └──────────────────┘
```

### 8.4 Modul Rekapitulasi & Export (Admin)

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| REKAP-01 | Tabel Rekapitulasi | Tabel lengkap SPO dengan filter bidang/tahun/tipe/status | P0 |
| REKAP-02 | Export Excel (.xlsx) | Unduh tabel rekapitulasi dalam format Excel | P0 |
| REKAP-03 | Export PDF Laporan | Unduh tabel rekapitulasi dalam format PDF (landscape) | P0 |
| REKAP-04 | Filter Multi-kriteria | Filter berdasarkan Bidang, Tahun, Tipe (Baru/Revisi), Status | P0 |
| REKAP-05 | Pencarian | Cari berdasarkan Nomor SPO atau Nama SPO | P0 |

### 8.5 Modul Halaman Publik (Viewer/Tanpa Login)

| ID | Fitur | Deskripsi | Prioritas |
|---|---|---|---|
| PUB-01 | Halaman Beranda | Daftar SPO aktif, searchbar, filter bidang & tahun | P0 |
| PUB-02 | Pencarian SPO | Cari SPO berdasarkan nomor atau nama | P0 |
| PUB-03 | Filter SPO | Filter berdasarkan bidang dan/atau tahun | P0 |
| PUB-04 | Detail SPO | Halaman detail informasi SPO (tanpa data sensitif) | P1 |
| PUB-05 | Unduh PDF | Tombol unduh PDF muncul hanya jika `is_downloadable = true` | P0 |
| PUB-06 | Informasi RS | Header dengan nama & logo RS Rubini | P0 |

---

## 9. Kebutuhan Non-Fungsional

| Kategori | Kebutuhan |
|---|---|
| **Performa** | Halaman publik load < 3 detik pada koneksi 4G |
| **Keamanan** | JWT token untuk sesi Admin; RLS (Row Level Security) di Supabase; file PDF hanya diakses via signed URL |
| **Responsivitas** | Mobile-friendly (responsive design, minimal layar 375px) |
| **Ketersediaan** | Uptime mengikuti SLA Vercel & Supabase free tier |
| **Skalabilitas** | Desain DB mendukung hingga 10.000 dokumen SPO |
| **Audit Trail** | Field `created_at`, `updated_at`, `created_by` wajib ada di tabel `spo` |
| **Validasi** | Nomor SPO harus unik; file harus berformat PDF; ukuran file maks 10MB |
| **Aksesibilitas** | Antarmuka dalam Bahasa Indonesia |

---

## 10. Alur Pengguna (User Flow)

### 10.1 Alur Admin — Menambah SPO Baru
```
Login ──► Dashboard Admin ──► Menu "Kelola SPO"
  ──► Klik [+ Tambah SPO]
  ──► Isi Form (Nomor, Nama, Bidang, Tanggal, Tipe, Upload PDF)
  ──► Set akses unduh publik (Ya/Tidak)
  ──► Klik [Simpan]
  ──► Konfirmasi sukses ──► SPO muncul di daftar
```

### 10.2 Alur Admin — Export Rekapitulasi
```
Dashboard Admin ──► Menu "Rekapitulasi"
  ──► Pilih filter (Bidang, Tahun, dll.)
  ──► Preview tabel hasil filter
  ──► Klik [Export Excel] atau [Export PDF]
  ──► File terunduh otomatis
```

### 10.3 Alur Publik — Mencari & Mengunduh SPO
```
Buka website Go-SPO (tanpa login)
  ──► Lihat daftar SPO aktif di beranda
  ──► Ketik nama/nomor SPO di searchbar ATAU pilih filter bidang/tahun
  ──► Lihat hasil pencarian
  ──► Klik SPO yang dicari ──► Halaman detail SPO
  ──► Jika tersedia: Klik [📥 Unduh PDF] ──► PDF terunduh
  ──► Jika tidak tersedia: Tombol unduh tidak ditampilkan
```

---

## 11. Struktur Halaman & Navigasi

### 11.1 Halaman Publik
```
/ (Beranda)
  └── Daftar SPO + Searchbar + Filter
  └── /spo/:id (Detail SPO)

/login (Halaman Login Admin)
```

### 11.2 Halaman Admin (Butuh Login)
```
/admin/dashboard       ← Dashboard statistik & grafik
/admin/spo             ← Daftar & kelola semua SPO
/admin/spo/tambah      ← Form tambah SPO baru
/admin/spo/:id/edit    ← Form edit SPO
/admin/rekapitulasi    ← Tabel rekap + export
/admin/pengaturan      ← Pengaturan akun admin (opsional)
```

---

## 12. Keamanan & Kebijakan Akses (Supabase RLS)

| Resource | Admin | Publik |
|---|---|---|
| Baca data SPO aktif | ✅ | ✅ |
| Baca data SPO tidak aktif | ✅ | ❌ |
| Tambah/Edit/Hapus SPO | ✅ | ❌ |
| Upload/Delete file PDF | ✅ | ❌ |
| Akses URL PDF (downloadable) | ✅ | ✅ (jika `is_downloadable = true`) |
| Akses URL PDF (non-downloadable) | ✅ | ❌ |
| Akses dashboard & rekapitulasi | ✅ | ❌ |

**Implementasi Keamanan:**
- Supabase Row Level Security (RLS) diaktifkan di semua tabel.
- File PDF di Supabase Storage menggunakan bucket `private`; Admin mendapat signed URL untuk unduhan publik yang dibatasi waktu (time-limited).
- Validasi input di sisi frontend DAN backend (Supabase policies).

---

## 13. Rencana Implementasi & Milestone

### Fase 1 — Setup & Fondasi (Estimasi: 1-2 minggu)
- [ ] Setup project React.js (Vite) + Tailwind CSS
- [ ] Setup project Supabase (DB, Auth, Storage)
- [ ] Konfigurasi environment variables
- [ ] Setup routing (React Router)
- [ ] Buat layout dasar (navbar, sidebar admin, footer)
- [ ] Implementasi halaman Login + autentikasi Admin
- [ ] Migrasi skema database (tabel `bidang` & `spo`)
- [ ] Seed data master bidang

### Fase 2 — Fitur Inti Admin (Estimasi: 2-3 minggu)
- [ ] CRUD SPO (Tambah, Lihat, Edit, Nonaktifkan)
- [ ] Upload & manajemen file PDF ke Supabase Storage
- [ ] Toggle akses unduh publik per SPO
- [ ] Validasi form input
- [ ] Halaman daftar SPO admin dengan filter & pencarian

### Fase 3 — Dashboard & Rekapitulasi (Estimasi: 1-2 minggu)
- [ ] Kartu ringkasan statistik
- [ ] Grafik per bidang (Recharts)
- [ ] Grafik tren per tahun (Recharts)
- [ ] Grafik baru vs revisi (Recharts)
- [ ] Halaman rekapitulasi dengan filter multi-kriteria
- [ ] Export Excel (SheetJS)
- [ ] Export PDF laporan (jsPDF)

### Fase 4 — Halaman Publik (Estimasi: 1 minggu)
- [ ] Halaman beranda publik (daftar SPO aktif)
- [ ] Fitur pencarian & filter publik
- [ ] Halaman detail SPO
- [ ] Tombol unduh PDF (kondisional)

### Fase 5 — Testing & Deployment (Estimasi: 1 minggu)
- [ ] Testing fungsional end-to-end
- [ ] Optimasi performa (lazy loading, pagination)
- [ ] Deploy ke Vercel (frontend)
- [ ] Konfigurasi domain custom (jika ada)
- [ ] User Acceptance Testing (UAT) dengan staf RS Rubini
- [ ] Dokumentasi penggunaan (user manual singkat)

---

## 14. Pertimbangan Biaya (Free Tier)

| Layanan | Plan | Batas Gratis | Catatan |
|---|---|---|---|
| **Vercel** | Hobby (Free) | 100 GB bandwidth/bulan | Cukup untuk internal RS |
| **Supabase** | Free | 500 MB DB, 1 GB Storage, 50.000 MAU | Cukup untuk versi awal |
| **Domain** | - | - | Opsional, bisa pakai subdomain Vercel |

> ⚠️ **Catatan:** Jika jumlah file PDF besar (>1 GB total), pertimbangkan upgrade Supabase Storage atau gunakan layanan storage alternatif (Cloudflare R2 — gratis 10 GB).

---

## 15. Asumsi & Risiko

### 15.1 Asumsi
- Admin memiliki akses internet yang stabil untuk mengelola data.
- Dokumen SPO sudah tersedia dalam format PDF sebelum diinput.
- Nomor SPO sudah memiliki format baku yang digunakan RS Rubini.

### 15.2 Risiko & Mitigasi

| Risiko | Kemungkinan | Dampak | Mitigasi |
|---|---|---|---|
| Limit free tier Supabase tercapai | Sedang | Tinggi | Monitor usage; siapkan upgrade plan jika diperlukan |
| Format nomor SPO tidak konsisten | Tinggi | Sedang | Buat panduan input nomor SPO; validasi format |
| File PDF berukuran besar | Sedang | Sedang | Batasi ukuran upload maks 10 MB; rekomendasikan kompres PDF |
| Supabase downtime | Rendah | Tinggi | Komunikasikan ke user; tidak ada mitigation mandiri (tergantung SLA Supabase) |

---

## 16. Glosarium

| Istilah | Penjelasan |
|---|---|
| SPO | Standar Pelayanan Operasional — dokumen prosedur baku pelayanan RS |
| Bidang | Kelompok unit kerja di RS Rubini (Pelayanan, Penunjang, Pengendalian, Sekretariat) |
| RLS | Row Level Security — fitur keamanan di PostgreSQL/Supabase |
| CRUD | Create, Read, Update, Delete — operasi dasar database |
| SPA | Single Page Application — jenis aplikasi web modern |
| JWT | JSON Web Token — format token autentikasi |
| Signed URL | URL sementara berisi token akses untuk file privat |
| UAT | User Acceptance Testing — pengujian oleh pengguna akhir |

---

*Dokumen ini dibuat sebagai panduan pengembangan Go-SPO versi 1.0.*
*Revisi dokumen harus disepakati oleh pemangku kepentingan terkait.*

**Versi:** 1.0 | **Tanggal:** Juni 2026 | **Dibuat untuk:** RS Rubini Kabupaten Mempawah