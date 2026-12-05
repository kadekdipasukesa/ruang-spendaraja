// src/components/Remidi/cbt/CbtEngine.jsx
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import { getStoredUserSession } from '../../../utils/authStorage';
import { useAntiCheat } from '../../../hooks/useAntiCheat';
import { useAudioQuiz } from '../../../hooks/useAudioQuiz';
import {
  SOAL_REMIDI_POOL,
  shuffleSoal,
  shuffleOpsi,
  hitungNilaiRemidi,
} from '../soal_remidi_pool';
import {
  normalizeExamConfig,
  REMIDI_TABLE_PRESET,
  computeSessionRemainingSeconds,
} from './CbtDefaults';
import {
  hasParticipatedInSas,
  hasUploadedLjkPhoto,
  KKM_SAS_INFORMATIKA,
} from '../../../hooks/PengumumanSas/usePengumumanData';
import CbtPinGate from './CbtPinGate';
import CbtWaitingRoom from './CbtWaitingRoom';
import CbtHeader from './CbtHeader';
import CbtQuestionCard from './CbtQuestionCard';
import CbtNavGrid from './CbtNavGrid';
import {
  CbtFullscreenPromptModal,
  CbtPauseViolationDialog,
  CbtConfirmSubmitModal,
  CbtWarningModal,
} from './CbtAntiCheatModals';
import CbtResultModal from './CbtResultModal';
import CbtReviewModal from './CbtReviewModal';
import AdminControlPanel from '../admin/AdminControlPanel';
import ModalLogin from '../../Navbar/ModalLogin';

/**
 * Engine CBT & Remidi Universal (Reusable untuk Remidi SAS 2026 maupun Ulangan/Kuis ke depan)
 */
export default function CbtEngine({
  title = 'Remidi SAS Ganjil Informatika',
  subtitle = `Khusus siswa Kelas 7 dengan nilai SAS < ${KKM_SAS_INFORMATIKA}. Gunakan PIN sesi dari guru.`,
  soalPool = SOAL_REMIDI_POOL,
  tableConfig = REMIDI_TABLE_PRESET,
  checkSasEligibility = true,
  backPath = '/pengumuman-sas',
  backLabel = 'Kembali ke Pengumuman SAS',
}) {
  const navigate = useNavigate();
  const { playBeep } = useAudioQuiz();
  const pinCol = tableConfig.pinColumn || 'pin_remidi';

  // --- IDENTITAS SISWA & ADMIN ---
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [eligibilityInfo, setEligibilityInfo] = useState({
    loading: Boolean(checkSasEligibility),
    eligible: true,
    kkm: KKM_SAS_INFORMATIKA,
  });
  const [previousSubmission, setPreviousSubmission] = useState(null);

  // --- ROOM & REALTIME ---
  const [activeRooms, setActiveRooms] = useState([]);
  const [sesi, setSesi] = useState(null);
  const [peserta, setPeserta] = useState(null);
  const [pesertaWaitingList, setPesertaWaitingList] = useState([]);
  const [pinInput, setPinInput] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(3600);

  // --- SOAL & JAWABAN ---
  const [soalUjian, setSoalUjian] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [jawabanSiswa, setJawabanSiswa] = useState({});
  const [raguSiswa, setRaguSiswa] = useState({});

  // --- KEAMANAN ANTI-CHEAT & ATTEMPT ---
  const [cheatCount, setCheatCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(1);
  const [violationReason, setViolationReason] = useState('umum');
  const [isPaused, setIsPaused] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [needsFullscreenPrompt, setNeedsFullscreenPrompt] = useState(false);

  // --- MODAL ---
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [warningModal, setWarningModal] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasilSelesai, setHasilSelesai] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Refs anti-stale closure
  const jawabanRef = useRef({});
  const raguRef = useRef({});
  const soalRef = useRef([]);
  const sesiRef = useRef(null);
  const userRef = useRef(null);
  const pesertaRef = useRef(null);
  const cheatRef = useRef(0);
  const attemptRef = useRef(1);
  const isSubmittingRef = useRef(false);
  const hasilRef = useRef(null);
  const countdownStartedRef = useRef(false);

  useEffect(() => { jawabanRef.current = jawabanSiswa; }, [jawabanSiswa]);
  useEffect(() => { raguRef.current = raguSiswa; }, [raguSiswa]);
  useEffect(() => { soalRef.current = soalUjian; }, [soalUjian]);
  useEffect(() => { sesiRef.current = sesi; }, [sesi]);
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { pesertaRef.current = peserta; }, [peserta]);
  useEffect(() => { cheatRef.current = cheatCount; }, [cheatCount]);
  useEffect(() => { attemptRef.current = attemptCount; }, [attemptCount]);
  useEffect(() => { hasilRef.current = hasilSelesai; }, [hasilSelesai]);

  const roomConfig = useMemo(
    () => normalizeExamConfig(sesi?.config_ujian, sesi?.kkm),
    [sesi?.config_ujian, sesi?.kkm]
  );

  // --- 1. CEK LOGIN & KELAYAKAN SAS 2026 ---
  const bootstrapPortal = useCallback(async (activeUser) => {
    setUser(activeUser);
    const adminFlag = activeUser.role === 'admin' || activeUser.role_2 === 'pengurus_lab';
    setIsAdmin(adminFlag);

    try {
      const [{ data: roomRows }, { data: prevSub }] = await Promise.all([
        supabase
          .from(tableConfig.sesi)
          .select('*')
          .in('status', ['waiting', 'starting', 'ongoing', 'active'])
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from(tableConfig.pengumpulan)
          .select('*')
          .eq('siswa_id', activeUser.id)
          .eq('program_kode', tableConfig.programKode)
          .maybeSingle(),
      ]);

      setActiveRooms(roomRows || []);
      if (prevSub) setPreviousSubmission(prevSub);

      if (checkSasEligibility) {
        const { data: sasRow } = await supabase
          .from('sas_2026')
          .select('*')
          .eq('siswa_id', activeUser.id)
          .eq('mata_pelajaran', 'Informatika')
          .maybeSingle();

        const kal = sasRow?.parameter_kalibrasi || {};
        const nilaiSas = Number(sasRow?.nilai_akhir ?? kal.nilai_akhir ?? 0);
        const kkm = KKM_SAS_INFORMATIKA;
        const participated = hasParticipatedInSas(sasRow);
        const hasPhoto = hasUploadedLjkPhoto(sasRow);

        if (!sasRow || !hasPhoto || !participated) {
          setEligibilityInfo({
            loading: false,
            eligible: false,
            statusType: 'belum_ikut',
            nilaiSas,
            kkm,
            reason: !hasPhoto
              ? 'Foto LJK belum terunggah di data SAS 2026. Ruang remidi hanya terbuka bagi peserta yang sudah mengikuti ujian.'
              : 'Data penilaian SAS 2026 Anda belum tersedia.',
          });
        } else if (nilaiSas < kkm) {
          setEligibilityInfo({
            loading: false,
            eligible: true,
            statusType: 'wajib_remidi',
            nilaiSas,
            kkm,
            reason: 'Nilai SAS Anda berada di bawah KKM. Selesaikan remidi dengan jujur untuk memperbaiki nilai.',
          });
        } else {
          setEligibilityInfo({
            loading: false,
            eligible: false,
            statusType: 'lulus',
            nilaiSas,
            kkm,
            reason: 'Selamat! Anda sudah lulus SAS Informatika dan tidak wajib mengikuti remidi.',
          });
        }
      }
    } catch (e) {
      console.warn('Init CBT portal warning:', e);
      setEligibilityInfo((prev) => ({ ...prev, loading: false }));
    }
  }, [tableConfig.sesi, tableConfig.pengumpulan, tableConfig.programKode, checkSasEligibility]);

  useEffect(() => {
    const stored = getStoredUserSession();
    if (!stored) {
      setEligibilityInfo((prev) => ({ ...prev, loading: false }));
      setWarningModal({
        title: 'Konfirmasi Login Diperlukan',
        message: 'Silakan login terlebih dahulu dengan akun siswa Anda untuk masuk ke ruang remidi.',
        primaryLabel: 'Login Sekarang',
        onPrimaryAction: () => {
          setWarningModal(null);
          setShowLoginModal(true);
        },
        onClose: () => {
          setWarningModal(null);
          navigate(backPath);
        },
      });
      return;
    }
    bootstrapPortal(stored);
  }, [bootstrapPortal, navigate, backPath]);

  // --- 2. INISIALISASI SUSUNAN SOAL & OPSI SISWA ---
  const initSoalPeserta = useCallback(async (sesiObj, pesertaObj, forceConfig = null) => {
    const cfg = normalizeExamConfig(forceConfig || sesiObj?.config_ujian, sesiObj?.kkm);
    const cacheOrderKey = `${tableConfig.storagePrefix}_order_${sesiObj.id}_${userRef.current?.id}`;
    const cacheAnsKey = `${tableConfig.storagePrefix}_ans_${sesiObj.id}_${userRef.current?.id}`;

    let resolvedOrder = [];
    let opsiOrderMap = {};
    let loadedAns = {};
    let loadedRagu = {};

    try {
      const { data: dbJawab } = await supabase
        .from(tableConfig.jawaban)
        .select('*')
        .eq('peserta_id', pesertaObj.id)
        .maybeSingle();

      if (dbJawab) {
        if (Array.isArray(dbJawab.soal_order) && dbJawab.soal_order.length > 0) {
          resolvedOrder = dbJawab.soal_order;
        }
        if (dbJawab.opsi_order_map && typeof dbJawab.opsi_order_map === 'object') {
          opsiOrderMap = dbJawab.opsi_order_map;
        }
        if (dbJawab.jawaban_map && typeof dbJawab.jawaban_map === 'object') {
          loadedAns = dbJawab.jawaban_map;
        }
        if (dbJawab.ragu_map && typeof dbJawab.ragu_map === 'object') {
          loadedRagu = dbJawab.ragu_map;
        }
      }
    } catch (e) {
      console.warn('Fallback order check:', e);
    }

    // Jika belum ada di DB, buat baru (acak sesuai config)
    if (resolvedOrder.length === 0) {
      const poolOrdered = cfg.acak_soal ? shuffleSoal(soalPool) : [...soalPool];
      resolvedOrder = poolOrdered.map((s) => s.id);
      poolOrdered.forEach((s) => {
        opsiOrderMap[s.id] = cfg.acak_opsi ? shuffleOpsi(s.opsi) : [...s.opsi];
      });

      await supabase.from(tableConfig.jawaban).upsert(
        {
          peserta_id: pesertaObj.id,
          soal_order: resolvedOrder,
          opsi_order_map: opsiOrderMap,
          jawaban_map: loadedAns,
          ragu_map: loadedRagu,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'peserta_id' }
      );
    }

    // Fallback localStorage jawaban jika lebih baru
    try {
      const localCached = localStorage.getItem(cacheAnsKey);
      if (localCached && Object.keys(loadedAns).length === 0) {
        loadedAns = JSON.parse(localCached) || {};
      }
      localStorage.setItem(cacheOrderKey, JSON.stringify({ resolvedOrder, opsiOrderMap }));
    } catch {
      // ignore storage error
    }

    const poolMap = Object.fromEntries(soalPool.map((s) => [s.id, s]));
    const builtList = resolvedOrder
      .map((id) => {
        const base = poolMap[id];
        if (!base) return null;
        return {
          ...base,
          opsi: Array.isArray(opsiOrderMap[id]) && opsiOrderMap[id].length > 0 ? opsiOrderMap[id] : base.opsi,
        };
      })
      .filter(Boolean);

    const finalSoal = builtList.length === soalPool.length ? builtList : [...soalPool];
    setSoalUjian(finalSoal);
    soalRef.current = finalSoal;
    setJawabanSiswa(loadedAns);
    jawabanRef.current = loadedAns;
    setRaguSiswa(loadedRagu);
    raguRef.current = loadedRagu;
    return finalSoal;
  }, [soalPool, tableConfig.jawaban, tableConfig.storagePrefix]);

  // --- 3. MASUK ROOM DENGAN PIN ---
  const handleJoinRoom = async (explicitPin = null) => {
    const cleanPin = (explicitPin || pinInput || '').trim().toUpperCase();
    if (!cleanPin) return;
    if (!user) return;

    setPinLoading(true);
    try {
      const { data: sesiData, error: sesiErr } = await supabase
        .from(tableConfig.sesi)
        .select('*')
        .eq(pinCol, cleanPin)
        .neq('status', 'archived')
        .maybeSingle();

      if (sesiErr || !sesiData) {
        setWarningModal({
          title: 'Token PIN Tidak Ditemukan',
          message: 'Token PIN salah, belum diaktifkan oleh guru pengawas, atau room sudah diarsipkan.',
          primaryLabel: 'Tutup',
        });
        return;
      }

      const cfg = normalizeExamConfig(sesiData.config_ujian, sesiData.kkm);

      // Cek filter kelas & kelayakan SAS (khusus non-admin)
      if (!isAdmin && sesiData.target_kelas && sesiData.target_kelas !== 'ALL') {
        if (String(user.Kelas || '').trim().toLowerCase() !== String(sesiData.target_kelas).trim().toLowerCase()) {
          setWarningModal({
            title: 'Akses Kelas Berbeda',
            message: `Maaf, sesi room ini khusus untuk Kelas ${sesiData.target_kelas}.`,
            primaryLabel: 'Mengerti',
          });
          return;
        }
      }
      if (!isAdmin && checkSasEligibility && cfg.hanya_dibawah_kkm && eligibilityInfo.eligible === false) {
        setWarningModal({
          title: 'Sudah Lulus SAS',
          message: `Nilai SAS Anda (${eligibilityInfo.nilaiSas}) sudah memenuhi KKM ${cfg.kkm} sehingga tidak perlu mengikuti remidi.`,
          primaryLabel: 'Mengerti',
        });
        return;
      }

      // Cek / daftarkan peserta
      let { data: existingP } = await supabase
        .from(tableConfig.peserta)
        .select('*')
        .eq('sesi_id', sesiData.id)
        .eq('siswa_id', user.id)
        .maybeSingle();

      if (!existingP) {
        const startIso = new Date().toISOString();
        const { data: insertedP, error: insErr } = await supabase
          .from(tableConfig.peserta)
          .insert([
            {
              sesi_id: sesiData.id,
              siswa_id: user.id,
              status_ujian: sesiData.status === 'ongoing' || sesiData.status === 'active' ? 'ongoing' : 'ready',
              cheat_count: 0,
              attempt_count: 1,
              total_poin_didapat: 0,
              joined_at: startIso,
              waktu_mulai_kerja: startIso,
            },
          ])
          .select()
          .single();

        if (insErr) throw insErr;
        existingP = insertedP;
      }

      setSesi(sesiData);
      sesiRef.current = sesiData;
      setPeserta(existingP);
      pesertaRef.current = existingP;
      setCheatCount(existingP.cheat_count || 0);
      setAttemptCount(existingP.attempt_count || 1);

      const activeSoal = await initSoalPeserta(sesiData, existingP, cfg);

      if (existingP.status_ujian === 'blocked') {
        setIsBlocked(true);
        const evalRes = hitungNilaiRemidi(jawabanRef.current, activeSoal, cfg.bobot_nilai);
        setHasilSelesai({ ...evalRes, attemptCount: existingP.attempt_count || 1 });
        setShowResultModal(true);
        return;
      }

      if (existingP.status_ujian === 'submitted') {
        const evalRes = hitungNilaiRemidi(jawabanRef.current, activeSoal, cfg.bobot_nilai);
        setHasilSelesai({
          ...evalRes,
          skor: existingP.nilai_akhir ?? evalRes.skor,
          rawScore: existingP.raw_score ?? evalRes.skor,
          isCapped: Boolean(existingP.is_capped),
          attemptCount: existingP.attempt_count || 1,
        });
        setIsTimeUp(Boolean(existingP.is_time_up));
        setShowResultModal(true);
        return;
      }

      // Jika room sudah berjalan (ongoing / active), langsung minta fullscreen
      if (sesiData.status === 'ongoing' || sesiData.status === 'active') {
        if (cfg.strict_anti_cheat && !document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => setNeedsFullscreenPrompt(true));
        }
      }
    } catch (err) {
      setWarningModal({
        title: 'Gagal Bergabung ke Sesi',
        message: err.message || String(err),
        primaryLabel: 'Tutup',
      });
    } finally {
      setPinLoading(false);
    }
  };

  // --- 4. SINKRONISASI WAITING ROOM & PERUBAHAN SESI REALTIME ---
  useEffect(() => {
    if (!sesi?.id) return;

    const loadWaiting = async () => {
      const { data } = await supabase
        .from(tableConfig.peserta)
        .select('*, master_siswa(id, NAMA, Kelas, "No Absen", foto_profile)')
        .eq('sesi_id', sesi.id)
        .order('joined_at', { ascending: true });
      if (data) setPesertaWaitingList(data);
    };

    loadWaiting();

    const chSesi = supabase
      .channel(`cbt_sesi_${sesi.id}_${Math.random().toString(36).slice(2, 6)}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: tableConfig.sesi, filter: `id=eq.${sesi.id}` },
        (payload) => {
          const updated = payload.new;
          if (!updated) return;
          setSesi(updated);
          sesiRef.current = updated;

          if (updated.status === 'starting' && !countdownStartedRef.current) {
            countdownStartedRef.current = true;
            let n = 3;
            setCountdown(n);
            playBeep(440, 0.1);
            const t = setInterval(() => {
              n--;
              if (n > 0) {
                setCountdown(n);
                playBeep(440, 0.1);
              } else if (n === 0) {
                setCountdown('MULAI!');
                playBeep(880, 0.3);
              } else {
                clearInterval(t);
                setCountdown(null);
                setSesi((prev) => (prev ? { ...prev, status: 'ongoing' } : prev));
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen?.().catch(() => setNeedsFullscreenPrompt(true));
                }
              }
            }, 1000);
          }

          if (updated.status === 'finished' && !hasilRef.current && !isSubmittingRef.current) {
            executeFinalSubmit(true, true);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: tableConfig.peserta, filter: `sesi_id=eq.${sesi.id}` },
        () => loadWaiting()
      )
      .subscribe();

    return () => supabase.removeChannel(chSesi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sesi?.id, tableConfig.sesi, tableConfig.peserta]);

  // --- 5. TIMER REALTIME SISA WAKTU ---
  const examActive = Boolean(
    sesi &&
      (sesi.status === 'ongoing' || sesi.status === 'active') &&
      !showResultModal &&
      !isBlocked
  );

  useEffect(() => {
    if (!examActive || !sesi) return;

    const tick = () => {
      const rem = computeSessionRemainingSeconds(sesi, peserta?.waktu_mulai_kerja);
      setRemainingSeconds(rem);

      if (rem === 0 && !isSubmittingRef.current && !hasilRef.current) {
        executeFinalSubmit(true, true);
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examActive, sesi?.id, sesi?.durasi_menit, sesi?.waktu_mulai, peserta?.waktu_mulai_kerja]);

  // --- 6. ANTI-CHEAT DETECTOR ---
  const handleViolation = useCallback(async (reason = 'umum') => {
    if (!examActive || isPaused || isBlocked || showConfirmModal || showResultModal) return;

    playBeep(220, 0.25);
    setViolationReason(reason);

    const nextCount = (cheatRef.current || 0) + 1;
    setCheatCount(nextCount);
    cheatRef.current = nextCount;

    const maxViol = roomConfig.max_pelanggaran || 3;
    const reachedLimit = nextCount >= maxViol;

    if (pesertaRef.current?.id) {
      await supabase
        .from(tableConfig.peserta)
        .update({
          cheat_count: nextCount,
          last_violation_reason: reason,
          status_ujian: reachedLimit ? 'blocked' : 'ongoing',
        })
        .eq('id', pesertaRef.current.id);
    }

    if (reachedLimit) {
      setIsBlocked(true);
      setIsPaused(false);
      await executeFinalSubmit(true, false, true);
    } else {
      setIsPaused(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examActive, isPaused, isBlocked, showConfirmModal, showResultModal, roomConfig.max_pelanggaran, tableConfig.peserta]);

  useAntiCheat({
    enabled: Boolean(examActive && roomConfig.strict_anti_cheat),
    isPaused: isPaused || showConfirmModal || showResultModal || needsFullscreenPrompt,
    isBlocked,
    blurGracePeriodMs: roomConfig.grace_period_ms || 1200,
    onViolation: handleViolation,
  });

  // --- 7. PILIH JAWABAN & AUTOSAVE ---
  const handleSelectAnswer = useCallback((soalId, opsiTeks) => {
    if (isBlocked || isPaused) return;
    setJawabanSiswa((prev) => {
      const next = { ...prev, [soalId]: opsiTeks };
      jawabanRef.current = next;

      if (sesiRef.current?.id && userRef.current?.id) {
        try {
          localStorage.setItem(
            `${tableConfig.storagePrefix}_ans_${sesiRef.current.id}_${userRef.current.id}`,
            JSON.stringify(next)
          );
        } catch {
          // ignore
        }
      }

      if (pesertaRef.current?.id) {
        supabase
          .from(tableConfig.jawaban)
          .upsert(
            {
              peserta_id: pesertaRef.current.id,
              jawaban_map: next,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'peserta_id' }
          )
          .then(({ error }) => {
            if (error) console.warn('Autosave jawaban warning:', error);
          });
      }

      return next;
    });
  }, [isBlocked, isPaused, tableConfig.jawaban, tableConfig.storagePrefix]);

  const handleToggleRagu = () => {
    const soal = soalUjian[currentIndex];
    if (!soal) return;
    setRaguSiswa((prev) => {
      const next = { ...prev };
      if (next[soal.id]) delete next[soal.id];
      else next[soal.id] = true;
      raguRef.current = next;

      if (pesertaRef.current?.id) {
        supabase
          .from(tableConfig.jawaban)
          .upsert(
            { peserta_id: pesertaRef.current.id, ragu_map: next, updated_at: new Date().toISOString() },
            { onConflict: 'peserta_id' }
          );
      }
      return next;
    });
  };

  // --- 8. SUBMIT FINAL & SIMPAN KE TABEL PENGUMPULAN TERPISAH ---
  const executeFinalSubmit = async (isAuto = false, timeExpired = false, blockedNow = false) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setShowConfirmModal(false);
    if (timeExpired) setIsTimeUp(true);

    try {
      const activeSesi = sesiRef.current;
      const activeUser = userRef.current;
      const activePeserta = pesertaRef.current;
      const activeSoal = soalRef.current.length > 0 ? soalRef.current : soalPool;
      const cfg = normalizeExamConfig(activeSesi?.config_ujian, activeSesi?.kkm);
      const answers = { ...jawabanRef.current };

      const evalRes = hitungNilaiRemidi(answers, activeSoal, cfg.bobot_nilai);
      const currAttempt = attemptRef.current || 1;
      const isCapped = currAttempt > cfg.max_pengulangan;
      const rawScore = evalRes.skor;
      const finalSkor = isCapped ? Math.min(cfg.skor_max_lewat, rawScore) : rawScore;

      // Proteksi skor terbaik
      let bestScore = finalSkor;
      if (activeUser?.id) {
        const { data: oldSub } = await supabase
          .from(tableConfig.pengumpulan)
          .select('skor_terbaik')
          .eq('siswa_id', activeUser.id)
          .eq('program_kode', tableConfig.programKode)
          .maybeSingle();
        if (oldSub && typeof oldSub.skor_terbaik === 'number') {
          bestScore = Math.max(oldSub.skor_terbaik, finalSkor);
        }
      }

      const finalStatus = blockedNow || isBlocked ? 'blocked' : 'submitted';

      if (activePeserta?.id) {
        await Promise.allSettled([
          supabase
            .from(tableConfig.peserta)
            .update({
              status_ujian: finalStatus,
              raw_score: rawScore,
              nilai_akhir: finalSkor,
              skor_terbaik: bestScore,
              is_capped: isCapped,
              is_time_up: Boolean(timeExpired),
              attempt_count: currAttempt,
              waktu_selesai_kerja: new Date().toISOString(),
              detail_hasil: {
                benar: evalRes.benar,
                salah: evalRes.salah,
                kosong: evalRes.kosong,
                total_soal: evalRes.totalSoal,
                kkm: cfg.kkm,
              },
            })
            .eq('id', activePeserta.id),
          supabase.from(tableConfig.jawaban).upsert(
            {
              peserta_id: activePeserta.id,
              jawaban_map: answers,
              ragu_map: raguRef.current,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'peserta_id' }
          ),
        ]);
      }

      // Simpan rekap resmi ke remidi_pengumpulan (terpisah total dari tugas_pengumpulan)
      if (activeUser?.id) {
        const payloadSubmit = {
          siswa_id: activeUser.id,
          sesi_id: activeSesi?.id ? String(activeSesi.id) : null,
          peserta_id: activePeserta?.id ? String(activePeserta.id) : null,
          program_kode: tableConfig.programKode,
          judul_program: activeSesi?.judul || title,
          mata_pelajaran: activeSesi?.mata_pelajaran || 'Informatika',
          status: finalStatus,
          skor_sas_awal: Number(eligibilityInfo?.nilaiSas || 0),
          skor_murni: rawScore,
          nilai_akhir: finalSkor,
          skor_terbaik: bestScore,
          kkm: cfg.kkm,
          lulus_kkm: bestScore >= cfg.kkm,
          jumlah_benar: evalRes.benar,
          jumlah_salah: evalRes.salah,
          jumlah_kosong: evalRes.kosong,
          total_soal: evalRes.totalSoal,
          attempt_count: currAttempt,
          cheat_count: cheatRef.current || 0,
          detail_jawaban: {
            jawaban_map: answers,
            soal_order: activeSoal.map((s) => s.id),
            is_capped: isCapped,
            is_time_up: Boolean(timeExpired),
          },
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { error: subErr } = await supabase
          .from(tableConfig.pengumpulan)
          .upsert(payloadSubmit, { onConflict: 'siswa_id, program_kode' });

        if (subErr) {
          console.warn('Simpan pengumpulan remidi warning:', subErr.message);
        } else {
          setPreviousSubmission(payloadSubmit);
        }
      }

      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }

      const summary = {
        ...evalRes,
        rawScore,
        skor: finalSkor,
        bestScore,
        isCapped,
        attemptCount: currAttempt,
      };
      setHasilSelesai(summary);
      hasilRef.current = summary;
      setShowResultModal(true);
    } catch (err) {
      if (!isAuto) {
        setWarningModal({
          title: 'Gagal Mengirim Jawaban',
          message: err.message || String(err),
          primaryLabel: 'Tutup',
        });
      }
    } finally {
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  // --- 9. PERBAIKI JAWABAN (TAMBAH PERCOBAAN) ---
  const handlePerbaikiJawaban = async () => {
    const nextAttempt = (attemptRef.current || 1) + 1;
    setAttemptCount(nextAttempt);
    attemptRef.current = nextAttempt;
    setHasilSelesai(null);
    hasilRef.current = null;
    setShowResultModal(false);

    if (pesertaRef.current?.id) {
      await supabase
        .from(tableConfig.peserta)
        .update({
          status_ujian: 'ongoing',
          attempt_count: nextAttempt,
        })
        .eq('id', pesertaRef.current.id);
    }

    if (roomConfig.strict_anti_cheat && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => setNeedsFullscreenPrompt(true));
    }
  };

  // --- RENDER: MODAL ADMIN OVERLAY ---
  const adminModalOverlay = showAdminModal ? (
    <div className="fixed inset-0 z-[99998] bg-slate-950/90 backdrop-blur-xl overflow-y-auto p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <AdminControlPanel
          tableConfig={tableConfig}
          onClose={() => setShowAdminModal(false)}
          onSelectSessionForFront={(pin) => {
            setPinInput(pin);
            setShowAdminModal(false);
          }}
        />
      </div>
    </div>
  ) : null;

  // FASE A: BELUM MASUK ROOM
  if (!sesi) {
    return (
      <>
        <CbtPinGate
          title={title}
          subtitle={subtitle}
          user={user}
          isAdmin={isAdmin}
          pinInput={pinInput}
          setPinInput={setPinInput}
          pinLoading={pinLoading}
          activeRooms={activeRooms}
          eligibilityInfo={checkSasEligibility ? eligibilityInfo : null}
          previousSubmission={previousSubmission}
          onJoinRoom={() => handleJoinRoom()}
          onSelectQuickRoom={(pin) => {
            setPinInput(pin);
            handleJoinRoom(pin);
          }}
        onOpenAdminPanel={() => setShowAdminModal(true)}
          onBack={() => navigate(backPath)}
        />
        <CbtWarningModal
          isOpen={Boolean(warningModal)}
          title={warningModal?.title}
          message={warningModal?.message}
          primaryLabel={warningModal?.primaryLabel || 'Mengerti'}
          onPrimaryAction={warningModal?.onPrimaryAction}
          onClose={warningModal?.onClose || (() => setWarningModal(null))}
        />
        <ModalLogin
          isOpen={showLoginModal}
          onClose={() => {
            setShowLoginModal(false);
            if (!user) navigate(backPath);
          }}
          onLoginSuccess={(loggedUser) => {
            setShowLoginModal(false);
            bootstrapPortal(loggedUser);
          }}
        />
        {adminModalOverlay}
      </>
    );
  }

  // FASE B: WAITING ROOM
  if (sesi.status === 'waiting' || sesi.status === 'starting') {
    return (
      <>
        <CbtWaitingRoom
          sesi={sesi}
          roomConfig={roomConfig}
          pesertaList={pesertaWaitingList}
          countdown={countdown}
          isAdmin={isAdmin}
          onLeaveRoom={() => {
            setSesi(null);
            setPeserta(null);
          }}
          onForceOpenAdmin={() => setShowAdminModal(true)}
        />
        {adminModalOverlay}
      </>
    );
  }

  // FASE C: EXAM WORKSPACE + RESULT MODALS
  const answeredCount = soalUjian.filter((s) => Boolean(jawabanSiswa[s.id])).length;
  const raguCount = soalUjian.filter((s) => Boolean(raguSiswa[s.id])).length;
  const activeSoal = soalUjian[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      <CbtHeader
        sesi={sesi}
        user={user}
        remainingSeconds={remainingSeconds}
        answeredCount={answeredCount}
        totalSoal={soalUjian.length}
        cheatCount={cheatCount}
        maxPelanggaran={roomConfig.max_pelanggaran}
        attemptCount={attemptCount}
        isAdmin={isAdmin}
        onRequestFullscreen={
          roomConfig.strict_anti_cheat
            ? () => document.documentElement.requestFullscreen?.().catch(() => {})
            : null
        }
        onOpenAdminPanel={() => setShowAdminModal(true)}
        onClickSubmit={() => setShowConfirmModal(true)}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8">
          <CbtQuestionCard
            soal={activeSoal}
            index={currentIndex}
            totalSoal={soalUjian.length}
            selectedAnswer={activeSoal ? jawabanSiswa[activeSoal.id] : ''}
            isRagu={activeSoal ? Boolean(raguSiswa[activeSoal.id]) : false}
            onSelectAnswer={handleSelectAnswer}
            onToggleRagu={handleToggleRagu}
            onPrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            onNext={() => setCurrentIndex((i) => Math.min(soalUjian.length - 1, i + 1))}
          />
        </div>

        <div className="lg:col-span-4">
          <CbtNavGrid
            soalList={soalUjian}
            currentIndex={currentIndex}
            jawabanMap={jawabanSiswa}
            raguMap={raguSiswa}
            onJumpTo={(idx) => setCurrentIndex(idx)}
            onClickSubmit={() => setShowConfirmModal(true)}
          />
        </div>
      </main>

      <CbtFullscreenPromptModal
        isOpen={needsFullscreenPrompt && !showResultModal}
        onEnterFullscreen={() => {
          document.documentElement.requestFullscreen?.().catch(() => {});
          setNeedsFullscreenPrompt(false);
        }}
      />

      <CbtPauseViolationDialog
        isOpen={isPaused && !isBlocked && !showResultModal}
        violationReason={violationReason}
        cheatCount={cheatCount}
        maxPelanggaran={roomConfig.max_pelanggaran}
        onResumeFullscreen={() => {
          document.documentElement.requestFullscreen?.().catch(() => {});
          setIsPaused(false);
        }}
      />

      <CbtConfirmSubmitModal
        isOpen={showConfirmModal}
        answeredCount={answeredCount}
        raguCount={raguCount}
        totalSoal={soalUjian.length}
        isSubmitting={isSubmitting}
        onCancel={() => setShowConfirmModal(false)}
        onConfirm={() => executeFinalSubmit(false, false, false)}
      />

      <CbtResultModal
        isOpen={showResultModal}
        hasil={hasilSelesai || {}}
        kkm={roomConfig.kkm}
        attemptCount={attemptCount}
        maxPengulangan={roomConfig.max_pengulangan}
        skorMaxLewat={roomConfig.skor_max_lewat}
        isTimeUp={isTimeUp && roomConfig.kunci_saat_waktu_habis}
        isBlocked={isBlocked}
        allowRevision={roomConfig.ijinkan_perbaikan}
        allowReview={roomConfig.ijinkan_review}
        onPerbaikiJawaban={handlePerbaikiJawaban}
        onOpenReview={() => setShowReviewModal(true)}
        onBack={() => navigate(backPath)}
        backLabel={backLabel}
      />

      <CbtReviewModal
        isOpen={showReviewModal}
        soalList={soalUjian}
        jawabanMap={jawabanSiswa}
        onClose={() => setShowReviewModal(false)}
      />

      <CbtWarningModal
        isOpen={Boolean(warningModal)}
        title={warningModal?.title}
        message={warningModal?.message}
        primaryLabel={warningModal?.primaryLabel || 'Mengerti'}
        onPrimaryAction={warningModal?.onPrimaryAction}
        onClose={warningModal?.onClose || (() => setWarningModal(null))}
      />

      {adminModalOverlay}
    </div>
  );
}
