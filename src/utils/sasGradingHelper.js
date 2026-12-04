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
    fotoBelakang,
    gradingStatus: getSasRecordStatus(record)
  };
}

/**
 * Menentukan status penilaian 4-tahap:
 * - 'sudah': Tervalidasi oleh guru (validasi_nilai = true atau data penilaian lama)
 * - 'ai_terkoreksi': Sudah diperiksa Batch AI, menunggu validasi guru (validasi_nilai = false)
 * - 'foto_tersimpan': Foto LJK sudah diunggah, belum dinilai AI maupun guru
 * - 'belum': Belum ada foto maupun nilai
 */
export function getSasRecordStatus(record) {
  if (!record) return 'belum';
  const kalibrasi = record.parameter_kalibrasi || {};
  const explicitStatus = record.status_penilaian || kalibrasi.status_penilaian;
  const validasiVal = record.validasi_nilai !== undefined ? record.validasi_nilai : kalibrasi.validasi_nilai;

  const hasPg = Object.values(record.jawaban_pilihan_ganda || {}).some(v => v && v !== '' && v !== 'Null');
  const hasEssayScore = Number(record.total_skor_essay) > 0 || Object.values(record.skor_essay || {}).some(v => Number(v) > 0);
  const hasAnswers = hasPg || hasEssayScore || Number(record.total_benar_pg) > 0;

  if (validasiVal === true || explicitStatus === 'sudah_dinilai') return 'sudah';
  if (explicitStatus === 'ai_terkoreksi' || (validasiVal === false && hasAnswers)) return 'ai_terkoreksi';
  if (hasAnswers) return 'sudah'; // Backwards-compatible untuk penilaian lama

  const hasPhoto = Boolean(record.file_id_drive || kalibrasi.foto_depan_url || kalibrasi.foto_belakang_url);
  if (explicitStatus === 'foto_tersimpan' || hasPhoto) return 'foto_tersimpan';

  return 'belum';
}

/**
 * Menghitung benar PG, total skor esai, dan nilai akhir skala 100 dari peta jawaban mentah.
 * Digunakan bersama oleh useInputNilai (form manual) dan BatchAiGraderModal (batch 1 kelas).
 */
export function computeRawSasScores(jawabanPG = {}, skorEssay = {}, bobotEssay = { '1': 10, '2': 10, '3': 10, '4': 10, '5': 10 }, formulaMode = '85_15') {
  const totalSoal = Object.keys(KUNCI_PG_INFORMATIKA_2026).length || 50;
  let benar = 0;
  for (let i = 1; i <= totalSoal; i++) {
    const noStr = String(i);
    if (jawabanPG[noStr] && jawabanPG[noStr] === KUNCI_PG_INFORMATIKA_2026[noStr]) {
      benar++;
    }
  }
  const totalBobotEssay = Object.values(bobotEssay).reduce((a, b) => Number(a) + Number(b), 0) || 50;
  const totalSkorEssay = Object.values(skorEssay).reduce((a, b) => Number(a) + Number(b), 0);

  let nilaiAkhir = 0;
  let bobotPG = 85;
  let bobotEssayVal = 15;
  if (formulaMode === '80_20') {
    bobotPG = 80;
    bobotEssayVal = 20;
    nilaiAkhir = Math.round((benar / totalSoal) * 80 + (totalSkorEssay / totalBobotEssay) * 20);
  } else if (formulaMode === '85_15') {
    bobotPG = 85;
    bobotEssayVal = 15;
    nilaiAkhir = Math.round((benar / totalSoal) * 85 + (totalSkorEssay / totalBobotEssay) * 15);
  } else if (formulaMode === '75_25') {
    bobotPG = 75;
    bobotEssayVal = 25;
    nilaiAkhir = Math.round((benar / totalSoal) * 75 + (totalSkorEssay / totalBobotEssay) * 25);
  } else {
    bobotPG = 71.4;
    bobotEssayVal = 28.6;
    const totalMaks = totalSoal + totalBobotEssay;
    nilaiAkhir = totalMaks > 0 ? Math.round(((benar + totalSkorEssay) / totalMaks) * 100) : 0;
  }

  return {
    benar,
    totalSkorEssay,
    totalBobotEssay,
    bobotPG,
    bobotEssayVal,
    nilaiAkhir: Math.min(100, Math.max(0, nilaiAkhir))
  };
}
