// src/components/Remidi/cbt/CbtDefaults.js

export const DEFAULT_EXAM_RULES = {
  max_pengulangan: 5,
  skor_max_lewat: 70,
  max_pelanggaran: 3,
  bobot_nilai: 100,
  kkm: 70,
  acak_soal: true,
  acak_opsi: true,
  strict_anti_cheat: true,
  ijinkan_perbaikan: true,
  kunci_saat_waktu_habis: true,
  ijinkan_review: true,
  hanya_dibawah_kkm: true,
  grace_period_ms: 1200,
};

export function normalizeExamConfig(rawConfig = {}, fallbackKkm = 70) {
  const cfg = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  return {
    max_pengulangan: typeof cfg.max_pengulangan === 'number' ? cfg.max_pengulangan : DEFAULT_EXAM_RULES.max_pengulangan,
    skor_max_lewat: typeof cfg.skor_max_lewat === 'number' ? cfg.skor_max_lewat : DEFAULT_EXAM_RULES.skor_max_lewat,
    max_pelanggaran: typeof cfg.max_pelanggaran === 'number' ? cfg.max_pelanggaran : DEFAULT_EXAM_RULES.max_pelanggaran,
    bobot_nilai: typeof cfg.bobot_nilai === 'number' ? cfg.bobot_nilai : DEFAULT_EXAM_RULES.bobot_nilai,
    kkm: typeof cfg.kkm === 'number' ? cfg.kkm : (typeof fallbackKkm === 'number' ? fallbackKkm : DEFAULT_EXAM_RULES.kkm),
    acak_soal: cfg.acak_soal !== false,
    acak_opsi: cfg.acak_opsi !== false,
    strict_anti_cheat: cfg.strict_anti_cheat !== false,
    ijinkan_perbaikan: cfg.ijinkan_perbaikan !== false,
    kunci_saat_waktu_habis: cfg.kunci_saat_waktu_habis !== false,
    ijinkan_review: cfg.ijinkan_review !== false,
    hanya_dibawah_kkm: cfg.hanya_dibawah_kkm !== false,
    grace_period_ms: typeof cfg.grace_period_ms === 'number' ? cfg.grace_period_ms : DEFAULT_EXAM_RULES.grace_period_ms,
  };
}

export const REMIDI_TABLE_PRESET = {
  sesi: 'remidi_sesi',
  peserta: 'remidi_peserta',
  jawaban: 'remidi_jawaban',
  pengumpulan: 'remidi_pengumpulan',
  pinColumn: 'pin_ujian',
  programKode: 'REMIDI_SAS_2026_INFORMATIKA',
  defaultJudul: 'Remidi SAS Ganjil Informatika Kelas 7 (2026/2027)',
  storagePrefix: 'remidi_sas_2026',
};

/**
 * Format hitung mundur sisa waktu:
 * - >= 24 jam: `1d 02h 15m 30s`
 * - >= 1 jam : `01:15:30`
 * - < 1 jam  : `15:30`
 */
export function formatRemainingSeconds(secondsTotal) {
  const sec = Math.max(0, Math.floor(secondsTotal));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;

  if (d > 0) {
    return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  }
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDurationBadge(durasiMenit) {
  const mins = Math.max(0, parseInt(durasiMenit, 10) || 60);
  if (mins >= 1440) {
    return formatRemainingSeconds(mins * 60);
  }
  return `${mins}m`;
}

export function computeSessionRemainingSeconds(sesi, startOverride = null, nowMs = Date.now()) {
  if (!sesi) return 0;
  const durasiSec = (parseInt(sesi.durasi_menit, 10) || 60) * 60;
  if (sesi.status === 'finished' || sesi.status === 'archived') return 0;
  if (sesi.status === 'waiting' || sesi.status === 'starting') return durasiSec;

  const startRef = startOverride || sesi.waktu_mulai || sesi.created_at;
  const startMs = new Date(startRef).getTime();
  if (Number.isNaN(startMs)) return durasiSec;

  const elapsed = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  return Math.max(0, durasiSec - elapsed);
}
