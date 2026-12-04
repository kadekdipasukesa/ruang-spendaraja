-- ==============================================================================
-- SQL MIGRASI: KOLOM validasi_nilai & status_penilaian UNTUK BATCH AI & VALIDASI CEPAT
-- Tabel: public.sas_2026
-- Jalankan script ini di SQL Editor Dashboard Supabase Anda.
-- ==============================================================================

ALTER TABLE public.sas_2026
ADD COLUMN IF NOT EXISTS validasi_nilai boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS status_penilaian text DEFAULT 'belum';

-- Backfill aman untuk data penilaian yang SUDAH ADA sebelumnya:
-- Baris yang sudah memiliki skor PG atau Esai sebelum kolom ini dibuat ditandai sudah tervalidasi.
UPDATE public.sas_2026
SET validasi_nilai = true,
    status_penilaian = 'sudah_dinilai'
WHERE (total_benar_pg > 0 OR total_skor_essay > 0)
  AND validasi_nilai IS NOT TRUE;

-- Baris yang baru punya arsip foto tetapi belum dinilai tetap validasi_nilai = false
UPDATE public.sas_2026
SET validasi_nilai = false,
    status_penilaian = 'foto_tersimpan'
WHERE (total_benar_pg IS NULL OR total_benar_pg = 0)
  AND (total_skor_essay IS NULL OR total_skor_essay = 0)
  AND file_id_drive IS NOT NULL;
