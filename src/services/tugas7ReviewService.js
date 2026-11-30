import { supabase } from '../lib/supabaseClient';

const GAME_ID = 'tugas_7_review';
export const TUGAS_7_ID = '3f888fcc-c4fd-4d48-b159-ec5bae4e03db';

/**
 * Mengambil status kunci akses pembahasan Tugas 7 dari tabel game_controls
 * @param {string} className - Kelas siswa (contoh: '7.1', '7.2', dst.)
 * @returns {Promise<{ isLocked: boolean, className: string }>}
 */
export async function getReviewControlStatus(className = 'ALL') {
  try {
    // 1. Cek aturan spesifik untuk kelas siswa
    if (className && className !== 'ALL') {
      const { data: classRule, error: errClass } = await supabase
        .from('game_controls')
        .select('is_locked, class_name')
        .eq('game_id', GAME_ID)
        .eq('class_name', className)
        .maybeSingle();

      if (!errClass && classRule) {
        return {
          isLocked: Boolean(classRule.is_locked),
          className: classRule.class_name,
        };
      }
    }

    // 2. Fallback: Cek aturan umum 'ALL' (Semua Kelas)
    const { data: allRule, error: errAll } = await supabase
      .from('game_controls')
      .select('is_locked, class_name')
      .eq('game_id', GAME_ID)
      .eq('class_name', 'ALL')
      .maybeSingle();

    if (!errAll && allRule) {
      return {
        isLocked: Boolean(allRule.is_locked),
        className: 'ALL',
      };
    }

    // Default jika belum ada baris di database: Terbuka (false) sesuai permintaan ulangan sudah selesai
    return { isLocked: false, className: 'ALL' };
  } catch (err) {
    console.warn('Gagal membaca status review dari game_controls:', err);
    return { isLocked: false, className: 'ALL' };
  }
}

/**
 * Menyimpan / mengubah status kunci akses pembahasan Tugas 7 oleh Admin
 * @param {string} className - 'ALL' atau nama kelas spesifik ('7.1', '7.2')
 * @param {boolean} isLocked - true jika dikunci, false jika dibuka
 */
export async function setReviewControlStatus(className = 'ALL', isLocked = false) {
  const targetClass = className || 'ALL';
  const { data, error } = await supabase
    .from('game_controls')
    .upsert(
      {
        game_id: GAME_ID,
        class_name: targetClass,
        is_locked: Boolean(isLocked),
      },
      { onConflict: 'game_id, class_name' }
    )
    .select();

  if (error) {
    console.error('Gagal simpan review status ke game_controls:', error);
    throw error;
  }
  return data;
}

/**
 * Realtime subscription untuk mendengarkan perubahan saklar game_controls tugas_7_review
 * @param {function} callback - Dipanggil dengan ({ isLocked, className }) setiap kali ada UPDATE/INSERT
 */
export function subscribeReviewControlStatus(callback) {
  const channelId = `t7_review_ctrl_${Math.random().toString(36).substring(2, 7)}`;
  const channel = supabase
    .channel(channelId)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'game_controls',
        filter: `game_id=eq.${GAME_ID}`,
      },
      (payload) => {
        if (payload?.new) {
          callback({
            isLocked: Boolean(payload.new.is_locked),
            className: payload.new.class_name,
          });
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Mengambil riwayat pengumpulan siswa untuk Tugas 7 dari ujian_jawaban (prioritas utama) & tugas_pengumpulan
 * @param {number|string} siswaId - ID siswa dari master_siswa
 */
export async function getStudentTugas7Submission(siswaId) {
  if (!siswaId) return null;
  try {
    // 1. Ambil data ujian_peserta & ujian_jawaban siswa (PRIORITAS UTAMA SESUAI SKEMA DATABASE)
    let answersFromUjianJawaban = null;
    let pesertaInfo = null;

    const { data: listPeserta, error: errP } = await supabase
      .from('ujian_peserta')
      .select('id, sesi_id, status_ujian, nilai_akhir, attempt_count, joined_at')
      .eq('siswa_id', siswaId)
      .order('id', { ascending: false });

    if (!errP && listPeserta && listPeserta.length > 0) {
      pesertaInfo = listPeserta[0];
      const pesertaIds = listPeserta.map((p) => p.id);

      const { data: listJawaban, error: errJ } = await supabase
        .from('ujian_jawaban')
        .select('peserta_id, jawaban_map, updated_at')
        .in('peserta_id', pesertaIds)
        .order('updated_at', { ascending: false });

      if (!errJ && listJawaban && listJawaban.length > 0) {
        // Cari jawaban_map pertama yang terisi jawaban
        const found = listJawaban.find((j) => j.jawaban_map && Object.keys(j.jawaban_map).length > 0) || listJawaban[0];
        if (found && found.jawaban_map) {
          answersFromUjianJawaban = found.jawaban_map;
        }
      }
    }

    // 2. Ambil dari tugas_pengumpulan untuk nilai resmi terverifikasi & cadangan
    const { data: pengumpulanData } = await supabase
      .from('tugas_pengumpulan')
      .select('*')
      .eq('tugas_id', TUGAS_7_ID)
      .eq('siswa_id', siswaId)
      .maybeSingle();

    const detail = pengumpulanData?.detail_jawaban || {};
    const customState = detail.customState || {};
    const answersFromPengumpulan = customState.jawaban_siswa || {};

    // Prioritaskan jawaban dari tabel public.ujian_jawaban
    const finalAnswers = answersFromUjianJawaban && Object.keys(answersFromUjianJawaban).length > 0
      ? answersFromUjianJawaban
      : answersFromPengumpulan;

    const hasSubmitted = Boolean(
      (pengumpulanData && pengumpulanData.status === 'dinilai') ||
      (pesertaInfo && (pesertaInfo.status_ujian === 'submitted' || pesertaInfo.status_ujian === 'blocked')) ||
      (finalAnswers && Object.keys(finalAnswers).length > 0)
    );

    if (!hasSubmitted && Object.keys(finalAnswers).length === 0) {
      return null;
    }

    const skor = pengumpulanData?.skor ?? pesertaInfo?.nilai_akhir ?? 0;
    const persentase = pengumpulanData?.persentase_skor ?? Math.round((skor / 100) * 100);
    const attemptCount = customState.attempt_count || pesertaInfo?.attempt_count || detail.meta?.attempt_count || 1;

    return {
      hasSubmitted: true,
      skor,
      persentase,
      attemptCount,
      submittedAt: pengumpulanData?.submitted_at || pesertaInfo?.joined_at || new Date().toISOString(),
      jawabanSiswa: finalAnswers,
      raguSiswa: customState.ragu_siswa || {},
      shuffledOrder: customState.shuffled_soal_order || null,
      detailJawaban: detail,
      pesertaId: pesertaInfo?.id || null,
      source: answersFromUjianJawaban ? 'ujian_jawaban' : 'tugas_pengumpulan',
    };
  } catch (err) {
    console.warn('Gagal membaca pengumpulan tugas 7 siswa:', err);
    return null;
  }
}
