// src/hooks/PengumumanSas/usePengumumanData.js
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { getStoredUserSession, clearUserSession } from '../../utils/authStorage';

export const KKM_SAS_INFORMATIKA = 70;

// Penanda di memori agar tidak menembak berulang jika tabel remidi_pengumpulan belum dibuat di Supabase
let remidiTableMissing = false;
let pendingLiveRemidiFetch = null;

function isMissingRelationError(err) {
  if (!err) return false;
  const code = String(err.code || '');
  const status = Number(err.status || 0);
  const msg = String(err.message || err.details || '');
  return (
    status === 404 ||
    code === 'PGRST205' ||
    code === '42P01' ||
    /Could not find the table|does not exist/i.test(msg)
  );
}

/**
 * Mengecek apakah siswa sudah memiliki foto LJK terunggah di sas_2026
 */
export function hasUploadedLjkPhoto(sasRow) {
  if (!sasRow) return false;
  const kal = sasRow.parameter_kalibrasi || {};
  return Boolean(sasRow.file_id_drive || kal.foto_depan_url || kal.foto_belakang_url);
}

/**
 * Mengecek apakah baris sas_2026 menandakan siswa sudah mengikuti / memiliki hasil SAS
 */
export function hasParticipatedInSas(sasRow) {
  if (!sasRow) return false;
  const kal = sasRow.parameter_kalibrasi || {};
  const nilai = Number(sasRow.nilai_akhir ?? kal.nilai_akhir ?? 0);
  const pgEntries = Object.values(sasRow.jawaban_pilihan_ganda || {}).filter((v) => String(v || '').trim() !== '');
  const hasPhoto = hasUploadedLjkPhoto(sasRow);
  const isValidated = Boolean(
    sasRow.validasi_nilai === true ||
    kal.validasi_nilai === true ||
    sasRow.status_penilaian === 'sudah_dinilai' ||
    sasRow.status_penilaian === 'ai_terkoreksi'
  );
  return nilai > 0 || pgEntries.length > 0 || isValidated || (hasPhoto && Number(sasRow.total_benar_pg || 0) > 0);
}

export const usePengumumanData = () => {
  const [user, setUser] = useState(() => getStoredUserSession());
  const [sasRecord, setSasRecord] = useState(null);
  const [remidiSubmission, setRemidiSubmission] = useState(null);
  const [top10Sas, setTop10Sas] = useState([]);
  const [liveRemidi, setLiveRemidi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingStudentSas, setLoadingStudentSas] = useState(false);

  const fetchTop10Sas = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('sas_2026')
        .select(`
          *,
          master_siswa (
            id,
            NAMA,
            Kelas,
            "No Absen",
            foto_profile
          )
        `)
        .eq('mata_pelajaran', 'Informatika')
        .gt('nilai_akhir', 0)
        .order('nilai_akhir', { ascending: false })
        .order('total_benar_pg', { ascending: false })
        .limit(25);

      if (error) throw error;

      const grade7Top = (data || [])
        .filter((row) => String(row.master_siswa?.Kelas || '').startsWith('7'))
        .slice(0, 10);

      setTop10Sas(grade7Top);
    } catch (err) {
      console.warn('Gagal memuat Top 10 SAS:', err.message);
    }
  }, []);

  const fetchLiveRemidi = useCallback(async () => {
    if (remidiTableMissing) return [];
    if (pendingLiveRemidiFetch) return pendingLiveRemidiFetch;

    pendingLiveRemidiFetch = (async () => {
      try {
        const { data, error } = await supabase
          .from('remidi_pengumpulan')
          .select(`
            id,
            nilai_akhir,
            skor_terbaik,
            lulus_kkm,
            attempt_count,
            updated_at,
            master_siswa (id, NAMA, Kelas, foto_profile)
          `)
          .eq('program_kode', 'REMIDI_SAS_2026_INFORMATIKA')
          .order('skor_terbaik', { ascending: false })
          .limit(15);

        if (error) {
          if (isMissingRelationError(error)) {
            remidiTableMissing = true;
          }
          return [];
        }

        const rows = data || [];
        setLiveRemidi(rows);
        return rows;
      } catch {
        return [];
      } finally {
        pendingLiveRemidiFetch = null;
      }
    })();

    return pendingLiveRemidiFetch;
  }, []);

  const fetchStudentSasData = useCallback(async (activeUser) => {
    if (!activeUser?.id) {
      setSasRecord(null);
      setRemidiSubmission(null);
      return;
    }

    setLoadingStudentSas(true);
    try {
      if (pendingLiveRemidiFetch) {
        await pendingLiveRemidiFetch;
      }

      const sasPromise = supabase
        .from('sas_2026')
        .select('*')
        .eq('siswa_id', activeUser.id)
        .eq('mata_pelajaran', 'Informatika')
        .maybeSingle();

      const remPromise = remidiTableMissing
        ? Promise.resolve({ data: null, error: null })
        : supabase
            .from('remidi_pengumpulan')
            .select('*')
            .eq('siswa_id', activeUser.id)
            .eq('program_kode', 'REMIDI_SAS_2026_INFORMATIKA')
            .maybeSingle();

      const [{ data: sasData }, { data: remData, error: remErr }] = await Promise.all([
        sasPromise,
        remPromise,
      ]);

      if (isMissingRelationError(remErr)) {
        remidiTableMissing = true;
      }

      setSasRecord(sasData || null);
      setRemidiSubmission(remData || null);
    } catch (err) {
      console.warn('Gagal memeriksa data SAS siswa:', err.message);
    } finally {
      setLoadingStudentSas(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      setLoading(true);
      await Promise.all([
        fetchTop10Sas(),
        fetchLiveRemidi(),
        user ? fetchStudentSasData(user) : Promise.resolve(),
      ]);
      if (mounted) setLoading(false);
    };
    init();

    const chSas = supabase
      .channel(`pengumuman_sas_live_${Math.random().toString(36).slice(2, 6)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sas_2026' }, () => {
        fetchTop10Sas();
        if (user?.id) fetchStudentSasData(user);
      })
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(chSas);
    };
  }, [user, fetchTop10Sas, fetchLiveRemidi, fetchStudentSasData]);

  const handleLoginSuccess = async (loggedInUser) => {
    setUser(loggedInUser);
    await fetchStudentSasData(loggedInUser);
  };

  const handleLogout = () => {
    clearUserSession();
    setUser(null);
    setSasRecord(null);
    setRemidiSubmission(null);
  };

  const sudahIkutSas = hasParticipatedInSas(sasRecord);
  const hasLjkPhoto = hasUploadedLjkPhoto(sasRecord);

  return {
    user,
    sasRecord,
    sudahIkutSas,
    hasLjkPhoto,
    remidiSubmission,
    top10Sas,
    liveRemidi,
    loading,
    loadingStudentSas,
    handleLoginSuccess,
    handleLogout,
    refreshStudentData: () => fetchStudentSasData(user),
  };
};
