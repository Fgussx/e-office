-- Setup E-Office Test Data
-- Run this in Supabase SQL Editor

-- 1. Insert Kategori Surat (if not exists)
INSERT INTO kategori_surat (kode_kategori, nama_kategori) 
SELECT 'SK-001', 'Surat Keputusan' WHERE NOT EXISTS (SELECT 1 FROM kategori_surat WHERE kode_kategori = 'SK-001');
INSERT INTO kategori_surat (kode_kategori, nama_kategori) 
SELECT 'SK-002', 'Surat Perintah' WHERE NOT EXISTS (SELECT 1 FROM kategori_surat WHERE kode_kategori = 'SK-002');
INSERT INTO kategori_surat (kode_kategori, nama_kategori) 
SELECT 'SK-003', 'Surat Pemberitahuan' WHERE NOT EXISTS (SELECT 1 FROM kategori_surat WHERE kode_kategori = 'SK-003');
INSERT INTO kategori_surat (kode_kategori, nama_kategori) 
SELECT 'SK-004', 'Surat Permohonan' WHERE NOT EXISTS (SELECT 1 FROM kategori_surat WHERE kode_kategori = 'SK-004');
INSERT INTO kategori_surat (kode_kategori, nama_kategori) 
SELECT 'SK-005', 'Surat Laporan' WHERE NOT EXISTS (SELECT 1 FROM kategori_surat WHERE kode_kategori = 'SK-005');

-- 2. Get auth user IDs (these must already exist in auth.users)
-- If users don't exist in auth yet, create them manually via Supabase Auth UI first

-- 3. Insert sample users (example UUIDs - REPLACE WITH REAL UUIDs FROM auth.users)
-- Run this query first to get real UUIDs:
-- SELECT id, email FROM auth.users;

-- Then insert with real UUIDs:
INSERT INTO users (id, email, nama_lengkap, jabatan, no_hp, role) 
SELECT id, email, SPLIT_PART(email, '@', 1), 
  CASE WHEN email LIKE '%admin%' THEN 'Administrator' 
       WHEN email LIKE '%pimpinan%' THEN 'Pimpinan' 
       ELSE 'Staf' END,
  '08123456789',
  CASE WHEN email LIKE '%admin%' THEN 'admin'::user_role
       WHEN email LIKE '%pimpinan%' THEN 'pimpinan'::user_role
       ELSE 'staf'::user_role END
FROM auth.users
WHERE NOT EXISTS (SELECT 1 FROM users WHERE users.id = auth.users.id);
