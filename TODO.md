# TODO - E-Office Inalite (Supabase)

## 1) Database (Supabase)
- [ ] Pastikan `database/supabase.sql` dieksekusi di Supabase (sesuaikan schema `auth` & enable ekstensi yang dibutuhkan jika ada).
- [ ] Buat/seed data awal untuk:
  - [ ] kategori_surat
  - [ ] user profil + mapping ke `auth.users` (jika perlu)

## 2) Backend / Wiring Supabase (Node/Express)
- [ ] Lengkapi `config/supabase.js` agar aman ketika env belum di-set (validasi error yang jelas).
- [ ] Buat modul akses DB (mis. `controllers/*` atau `services/*`):
  - [ ] kategori_surat CRUD
  - [ ] surat_masuk CRUD
  - [ ] surat_keluar CRUD
  - [ ] disposisi CRUD (untuk relasi surat_masuk)
  - [ ] tembusan CRUD (untuk relasi surat)
  - [ ] verifikasi_surat CRUD/proses (untuk surat_keluar)
- [ ] Buat routes endpoint (mis. REST) untuk fitur inti:
  - [ ] `GET/POST/PUT/DELETE` yang dibutuhkan sesuai flow
- [ ] Terapkan validasi input + error handling terstandar.

## 3) Web UI (EJS)
- [ ] Buat halaman inti (minimal untuk *critical path*):
  - [ ] Halaman Daftar Kategori Surat
  - [ ] Halaman Buat & Daftar Surat Masuk
  - [ ] Halaman Buat & Daftar Surat Keluar
- [ ] Wire halaman EJS ke endpoint backend (form submit + listing data).
- [ ] Tambahkan navigasi dasar (navbar/menu).

## 4) Auth / Session (Critical Path berikutnya setelah data CRUD jalan)
- [ ] Integrasi login (opsi Supabase Auth) + mapping ke tabel `users`.
- [ ] Middleware role-based access control:
  - [ ] `admin`, `pimpinan`, `staf` sesuai kebutuhan.

## 5) Testing (Critical-path testing sesuai permintaan)
- [ ] Verifikasi render UI:
  - [ ] akses `/` dan `/health`
  - [ ] pastikan `/public/styles.css` ter-load benar
- [ ] Verifikasi minimal Supabase wiring:
  - [ ] tambah & baca `kategori_surat`
  - [ ] tambah & baca `surat_masuk`
  - [ ] tambah & baca `surat_keluar`
- [ ] Verifikasi error path dasar:
  - [ ] input kosong / format salah -> respon 400
  - [ ] item tidak ada -> respon 404
- [ ] Verifikasi security dasar:
  - [ ] role-based protection minimal untuk endpoint CRUD sensitif (setelah auth aktif)
