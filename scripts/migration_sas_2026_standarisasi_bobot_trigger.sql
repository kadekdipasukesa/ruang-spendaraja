-- ==============================================================================
-- SQL MIGRASI: STANDARISASI SKOR ESAI (0-10), KOLOM BOBOT, & TRIGGER NILAI AKHIR
-- Tabel: public.sas_2026 (Sumatif Akhir Semester Ganjil 2026/2027)
-- Jalankan script ini di SQL Editor Dashboard Supabase Anda.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Tambahkan Kolom Standarisasi Bobot, Nilai Akhir, & Catatan Guru
-- ------------------------------------------------------------------------------
ALTER TABLE public.sas_2026 
ADD COLUMN IF NOT EXISTS bobot_pg numeric DEFAULT 85,
ADD COLUMN IF NOT EXISTS bobot_essay numeric DEFAULT 15,
ADD COLUMN IF NOT EXISTS bobot_essay_per_soal jsonb DEFAULT '{"1": 10, "2": 10, "3": 10, "4": 10, "5": 10}'::jsonb,
ADD COLUMN IF NOT EXISTS formula_mode text DEFAULT '85_15',
ADD COLUMN IF NOT EXISTS nilai_akhir numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS catatan_guru text DEFAULT '',
ADD COLUMN IF NOT EXISTS catatan_essay jsonb DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS status_penilaian text DEFAULT 'belum',
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- ------------------------------------------------------------------------------
-- 2. Fungsi Trigger: Otomatis Menghitung Nilai Akhir Saat Insert / Update
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.trg_fn_calculate_sas_2026_nilai_akhir()
RETURNS trigger AS $$
DECLARE
    v_total_soal_pg numeric := 50;
    v_benar_pg numeric := COALESCE(NEW.total_benar_pg, 0);
    v_skor_essay numeric := COALESCE(NEW.total_skor_essay, 0);
    v_bobot_pg numeric := COALESCE(NEW.bobot_pg, 85);
    v_bobot_essay numeric := COALESCE(NEW.bobot_essay, 15);
    v_mode text := COALESCE(NEW.formula_mode, '85_15');
    v_kontribusi_pg numeric := 0;
    v_kontribusi_essay numeric := 0;
    v_total_bobot_essay numeric := 50; -- Default 5 butir x 10 poin = 50
BEGIN
    -- 1. Hitung total bobot butir esai dari JSONB bobot_essay_per_soal jika ada
    IF NEW.bobot_essay_per_soal IS NOT NULL THEN
        SELECT COALESCE(SUM(val::numeric), 50)
        INTO v_total_bobot_essay
        FROM jsonb_each_text(NEW.bobot_essay_per_soal) AS t(key, val);
    END IF;

    IF v_total_bobot_essay <= 0 THEN
        v_total_bobot_essay := 50;
    END IF;

    -- 2. Hitung kontribusi PG dan Esai berdasarkan formula_mode
    IF v_mode = '85_15' THEN
        v_kontribusi_pg := (v_benar_pg / v_total_soal_pg) * 85.0;
        v_kontribusi_essay := (v_skor_essay / v_total_bobot_essay) * 15.0;
        NEW.bobot_pg := 85;
        NEW.bobot_essay := 15;
        NEW.nilai_akhir := ROUND(v_kontribusi_pg + v_kontribusi_essay);

    ELSIF v_mode = '80_20' THEN
        v_kontribusi_pg := (v_benar_pg / v_total_soal_pg) * 80.0;
        v_kontribusi_essay := (v_skor_essay / v_total_bobot_essay) * 20.0;
        NEW.bobot_pg := 80;
        NEW.bobot_essay := 20;
        NEW.nilai_akhir := ROUND(v_kontribusi_pg + v_kontribusi_essay);

    ELSIF v_mode = '75_25' THEN
        v_kontribusi_pg := (v_benar_pg / v_total_soal_pg) * 75.0;
        v_kontribusi_essay := (v_skor_essay / v_total_bobot_essay) * 25.0;
        NEW.bobot_pg := 75;
        NEW.bobot_essay := 25;
        NEW.nilai_akhir := ROUND(v_kontribusi_pg + v_kontribusi_essay);

    ELSIF v_mode = 'mentah_70' THEN
        -- Mode mentah 70 kisi-kisi asli
        NEW.bobot_pg := 71.4;
        NEW.bobot_essay := 28.6;
        NEW.nilai_akhir := ROUND(((v_benar_pg + v_skor_essay) / 70.0) * 100.0);

    ELSE
        -- Mode Custom menggunakan nilai persentase bobot_pg dan bobot_essay
        v_kontribusi_pg := (v_benar_pg / v_total_soal_pg) * v_bobot_pg;
        v_kontribusi_essay := (v_skor_essay / v_total_bobot_essay) * v_bobot_essay;
        NEW.nilai_akhir := ROUND(v_kontribusi_pg + v_kontribusi_essay);
    END IF;

    -- Pastikan batas nilai 0 - 100
    IF NEW.nilai_akhir > 100 THEN
        NEW.nilai_akhir := 100;
    ELSIF NEW.nilai_akhir < 0 THEN
        NEW.nilai_akhir := 0;
    END IF;

    NEW.updated_at := now();

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 3. Pasang Trigger Otomatis pada Tabel sas_2026
-- ------------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_sas_2026_auto_nilai_akhir ON public.sas_2026;
CREATE TRIGGER trg_sas_2026_auto_nilai_akhir
BEFORE INSERT OR UPDATE ON public.sas_2026
FOR EACH ROW
EXECUTE FUNCTION public.trg_fn_calculate_sas_2026_nilai_akhir();

-- ------------------------------------------------------------------------------
-- 4. Backfill Baris yang Sudah Ada: Langsung Picu Trigger untuk Hitung Nilai Akhir
-- ------------------------------------------------------------------------------
UPDATE public.sas_2026
SET formula_mode = COALESCE(formula_mode, '85_15'),
    bobot_pg = COALESCE(bobot_pg, 85),
    bobot_essay = COALESCE(bobot_essay, 15)
WHERE id IS NOT NULL;

-- ==============================================================================
-- TIPS OPERASIONAL GURU DI KEMUDIAN HARI:
-- Jika sewaktu-waktu guru ingin mengubah bobot seluruh siswa (misal ke 80% PG : 20% Esai):
-- Cukup jalankan 1 perintah SQL ini:
--
--   UPDATE public.sas_2026 SET formula_mode = '80_20';
--
-- Trigger di atas akan langsung menghitung ulang nilai_akhir SEMUA siswa secara instan!
-- Data murni skor esai 0-10 dan total benar PG tetap utuh dan aman.
-- ==============================================================================
