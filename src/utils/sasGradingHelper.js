// src/utils/sasGradingHelper.js
import { KUNCI_PG_INFORMATIKA_2026 } from '../hooks/SAS/useInputNilai';

export const KELAS_7_LIST = [
  '7.1', '7.2', '7.3', '7.4', '7.5', '7.6',
  '7.7', '7.8', '7.9', '7.10', '7.11'
];

/**
 * Normalisasi string kelas agar pencocokan kelas '7.1', 'VII.1', ' 7.1 ' konsisten.
 */
export function normalizeKelas7(kelasStr) {
  if (!kelasStr) return '';
  let clean = String(kelasStr).trim().toUpperCase().replace(/^KELAS\s+/i, '');
  clean = clean.replace(/^VII[.\-\s]*/, '7.');
  return clean;
}

/**
 * Menghitung rincian nilai SAS 2026 dari baris record tabel `sas_2026`
 * Mendukung data hasil trigger DB maupun data lama sebelum migrasi.
 */
export function computeSasRecordSummary(record) {
  if (!record) return null;

  const kalibrasi = record.parameter_kalibrasi || {};
  const jawabanPG = record.jawaban_pilihan_ganda || {};
  const skorEssay = record.skor_essay || {};
  const totalSoalPG = Object.keys(KUNCI_PG_INFORMATIKA_2026).length || 50;

  // Hitung ulang benar PG secara presisi dari jawaban_pilihan_ganda jika ada
  let benarPG = Number(record.total_benar_pg) || 0;
  let salahPG = 0;
  let kosongPG = 0;
  const detailPG = {};

  if (Object.keys(jawabanPG).length > 0) {
    let calcBenar = 0;
    for (let i = 1; i <= totalSoalPG; i++) {
      const noStr = String(i);
      const ans = jawabanPG[noStr];
      const key = KUNCI_PG_INFORMATIKA_2026[noStr];
      if (!ans || ans === 'Null' || ans === '') {
        kosongPG++;
        detailPG[noStr] = { status: 'kosong', jawaban: '', kunci: key };
      } else if (ans === key) {
        calcBenar++;
        detailPG[noStr] = { status: 'benar', jawaban: ans, kunci: key };
      } else {
        salahPG++;
        detailPG[noStr] = { status: 'salah', jawaban: ans, kunci: key };
      }
    }
    benarPG = calcBenar;
  }

  const totalSkorEssay = record.total_skor_essay !== undefined && record.total_skor_essay !== null
    ? Number(record.total_skor_essay)
    : Object.values(skorEssay).reduce((acc, v) => acc + (Number(v) || 0), 0);

  // Tentukan bobot maksimal butir esai (default 50 untuk standar 0-10, atau 20 untuk data lama)
  const bobotEssayObj = record.bobot_essay_per_soal || kalibrasi.bobot_essay_per_soal || null;
  let totalBobotEssay = 50;
  if (bobotEssayObj && typeof bobotEssayObj === 'object') {
    totalBobotEssay = Object.values(bobotEssayObj).reduce((acc, v) => acc + (Number(v) || 0), 0) || 50;
  } else {
    // Deteksi legacy 20 poin jika tidak ada metadata bobot_essay_per_soal dan semua skor <= 6
    const maxItem = Math.max(0, ...Object.values(skorEssay).map(v => Number(v) || 0));
    if (maxItem <= 6 && totalSkorEssay <= 20) {
      totalBobotEssay = 20;
    }
  }

  const formulaMode = record.formula_mode || kalibrasi.formulaMode || '85_15';
  let bobotPG = Number(record.bobot_pg ?? kalibrasi.bobot_pg ?? 85);
  let bobotEssay = Number(record.bobot_essay ?? kalibrasi.bobot_essay ?? 15);

  if (formulaMode === '80_20') {
    bobotPG = 80;
    bobotEssay = 20;
  } else if (formulaMode === '85_15') {
    bobotPG = 85;
    bobotEssay = 15;
  } else if (formulaMode === '75_25') {
    bobotPG = 75;
    bobotEssay = 25;
  }

  let kontribusiPG = 0;
  let kontribusiEssay = 0;
  let nilaiAkhir = 0;

  if (formulaMode === 'mentah_70') {
    const maks = totalSoalPG + totalBobotEssay;
    kontribusiPG = maks > 0 ? (benarPG / maks) * 100 : 0;
    kontribusiEssay = maks > 0 ? (totalSkorEssay / maks) * 100 : 0;
    nilaiAkhir = Math.round(kontribusiPG + kontribusiEssay);
  } else {
    kontribusiPG = (benarPG / totalSoalPG) * bobotPG;
    kontribusiEssay = totalBobotEssay > 0 ? (totalSkorEssay / totalBobotEssay) * bobotEssay : 0;
    nilaiAkhir = Math.round(kontribusiPG + kontribusiEssay);
  }

  // Prioritaskan nilai_akhir dari trigger DB jika kolomnya sudah tersedia & > 0
  if (record.nilai_akhir !== undefined && record.nilai_akhir !== null) {
    nilaiAkhir = Number(record.nilai_akhir);
  } else if (kalibrasi.nilai_akhir !== undefined && kalibrasi.nilai_akhir !== null) {
    nilaiAkhir = Number(kalibrasi.nilai_akhir);
  }

  const catatanEssay = record.catatan_essay || kalibrasi.catatan_essay || {};
  const catatanGuru = record.catatan_guru || kalibrasi.catatan_guru || '';
  const fotoDepan = record.file_id_drive || kalibrasi.foto_depan_url || null;
  const fotoBelakang = kalibrasi.foto_belakang_url || null;

  return {
    benarPG,
    salahPG,
    kosongPG,
    totalSoalPG,
    detailPG,
    totalSkorEssay,
    totalBobotEssay,
    bobotEssayObj: bobotEssayObj || (totalBobotEssay === 20 ? { '1': 4, '2': 6, '3': 4, '4': 4, '5': 2 } : { '1': 10, '2': 10, '3': 10, '4': 10, '5': 10 }),
    formulaMode,
    bobotPG,
    bobotEssay,
    kontribusiPG: Math.round(kontribusiPG * 10) / 10,
    kontribusiEssay: Math.round(kontribusiEssay * 10) / 10,
    nilaiAkhir,
    catatanEssay,
    catatanGuru,
    fotoDepan,
    fotoBelakang
  };
}
