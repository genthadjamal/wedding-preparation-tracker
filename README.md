# Wedding Preparation Tracker

Aplikasi web pelacak dan pencatatan persiapan pernikahan dalam Bahasa Indonesia menggunakan Next.js (App Router), Tailwind CSS, TypeScript, Recharts, Lucide-react, dan dukungan skema Supabase.

## Fitur Utama
- **Dashboard Ringkasan (`/`)**: Countdown timer akad/resepsi, 4 KPI utama, grafik Donut alokasi anggaran, grafik Bar progres per fase, dan 5 jadwal jatuh tempo terdekat (14 hari ke depan).
- **Checklist & Timeline (`/checklist`)**: Pengelompokan 5 fase waktu (H-12 bulan hingga Hari-H), filter status/prioritas/PIC, toggle selesai langsung terhubung ke Dashboard, serta modal tambah/edit.
- **Anggaran & Pengeluaran (`/budget`)**: Tabel estimasi vs harga deal, sisa tagihan otomatis, peringatan over-budget, link bukti transfer, dan ekspor CSV.
- **Manajemen Vendor (`/vendors`)**: Perbandingan kandidat vendor, tombol chat WhatsApp (`wa.me`), status survei hingga deal.
- **Daftar Tamu & RSVP (`/guests`)**: Pencatatan tamu per grup, pax untuk estimasi catering, status RSVP cepat, dan status souvenir.
- **Dokumen & Catatan (`/notes`)**: Checksheet berkas KUA/Catatan Sipil, daftar seserahan & mahar, serta panitia keluarga & kontak darurat.

## Cara Menjalankan Secara Lokal

1. Masuk ke folder proyek dan install dependensi (jika belum):
   ```bash
   cd wedding-tracker
   npm install
   ```
2. (Opsional) Jika ingin menghubungkan ke Supabase, salin `.env.local.example` menjadi `.env.local`, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`, lalu jalankan script `supabase/schema.sql` di SQL Editor Supabase.
3. Jalankan server development:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` di browser.
