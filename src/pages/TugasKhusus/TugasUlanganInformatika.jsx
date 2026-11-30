import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';

// Import Pool Soal & Helpers
import {
  SOAL_POOL,
  shuffleSoal,
  shuffleOpsi,
  hitungNilaiSiswa,
} from '../../components/RuangBelajar/TugasKhusus/Tugas7/soal_pool';

// Import Helper Schema v2.0
import { buildStandardDetailJawaban } from '../../utils/tugasSchemaHelper';

// Import Audio Quiz Helper
import { useAudioQuiz } from '../../hooks/useAudioQuiz';

// Import Anti-Cheat Hook Komprehensif
import { useAntiCheat } from '../../hooks/useAntiCheat';

// Import Sub-Komponen UI Tugas 7
import TugasUlanganHeader from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganHeader';
import TugasUlanganPinInput from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganPinInput';
import TugasUlanganWaitingRoom from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganWaitingRoom';
import TugasUlanganQuestionCard from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganQuestionCard';
import TugasUlanganNavGrid from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganNavGrid';
import TugasUlanganAsistenPanel from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganAsistenPanel';
import TugasUlanganPauseDialog from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganPauseDialog';
import TugasUlanganSelesaiModal from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganSelesaiModal';
import TugasUlanganReviewModal from '../../components/RuangBelajar/TugasKhusus/Tugas7/TugasUlanganReviewModal';
import ModalKonfirmasiKirim from '../../components/RuangBelajar/TugasKhusus/Tugas7/ModalKonfirmasiKirim';
import ModalPromptFullscreen from '../../components/RuangBelajar/TugasKhusus/Tugas7/ModalPromptFullscreen';
import AdminPanelUlanganTugas7 from '../../components/RuangBelajar/TugasKhusus/Tugas7/Admin/AdminPanelUlanganTugas7';
import {
  getReviewControlStatus,
  subscribeReviewControlStatus,
  getStudentTugas7Submission,
} from '../../services/tugas7ReviewService';

// ID Tugas 7 di tabel tugas_master
const TUGAS_7_ID = '3f888fcc-c4fd-4d48-b159-ec5bae4e03db';
const TUGAS_7_KODE = 'TUGAS-07-ULANGAN-INFORMATIKA';

export default function TugasUlanganInformatika() {
  const navigate = useNavigate();
  const { playBeep } = useAudioQuiz();

  // --- 1. STATE IDENTITAS & AUTENTIKASI ---
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // --- 1B. STATE REVIEW JAWABAN (GAME_CONTROLS TUGAS_7_REVIEW) ---
  const [isReviewLocked, setIsReviewLocked] = useState(false);
  const [submissionData, setSubmissionData] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // --- 2. STATE SESI & REALTIME ---
  const [sesi, setSesi] = useState(null);
  const [peserta, setPeserta] = useState(null);
  const [pinInput, setPinInput] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [pesertaCount, setPesertaCount] = useState(1);
  const [pesertaWaitingList, setPesertaWaitingList] = useState([]);
  const [countdown, setCountdown] = useState(null);

  // --- 3. STATE PENGERJAAN SOAL ---
  const [soalUjian, setSoalUjian] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [jawabanSiswa, setJawabanSiswa] = useState({});
  const [raguSiswa, setRaguSiswa] = useState({});

  // --- 4. STATE KEAMANAN / ANTI-CHEAT & PERCOBAAN ---
  const [cheatCount, setCheatCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(1);
  const [violationReason, setViolationReason] = useState('umum');
  const [isPaused, setIsPaused] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [needsFullscreenPrompt, setNeedsFullscreenPrompt] = useState(false);
  const cheatCooldownRef = useRef(false);

  // --- KONFIGURASI ATURAN ROOM DINAMIS DARI DATABASE ---
  const roomConfig = useMemo(() => {
    const cfg = sesi?.config_ujian || {};
    return {
      max_pengulangan: typeof cfg.max_pengulangan === 'number' ? cfg.max_pengulangan : 5,
      skor_max_lewat: typeof cfg.skor_max_lewat === 'number' ? cfg.skor_max_lewat : 75,
      max_pelanggaran: typeof cfg.max_pelanggaran === 'number' ? cfg.max_pelanggaran : 3,
      bobot_nilai: typeof cfg.bobot_nilai === 'number' ? cfg.bobot_nilai : 100,
      kkm: typeof cfg.kkm === 'number' ? cfg.kkm : 75,
      ijinkan_perbaikan: cfg.ijinkan_perbaikan !== false,
      kunci_saat_waktu_habis: cfg.kunci_saat_waktu_habis !== false,
    };
  }, [sesi?.config_ujian]);

  // --- 5. STATE UI / MODAL & ADMIN ---
  const [showAsisten, setShowAsisten] = useState(true);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showConfirmSubmitModal, setShowConfirmSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasilSelesai, setHasilSelesai] = useState(null);
  const [showSelesaiModal, setShowSelesaiModal] = useState(false);

  // Waktu mulai pengerjaan untuk telemetri
  const startTimeRef = useRef(Date.now());

  // REFS PENJAGA KONSISTENSI DATA (MENCEGAH STALE CLOSURE DI REALTIME & TIMER)
  const jawabanSiswaRef = useRef({});
  const soalUjianRef = useRef([]);
  const sesiRef = useRef(null);
  const userRef = useRef(null);
  const pesertaRef = useRef(null);
  const isSubmittingRef = useRef(false);
  const hasilSelesaiRef = useRef(null);
  const attemptCountRef = useRef(1);

  useEffect(() => { jawabanSiswaRef.current = jawabanSiswa; }, [jawabanSiswa]);
  useEffect(() => { soalUjianRef.current = soalUjian; }, [soalUjian]);
  useEffect(() => { sesiRef.current = sesi; }, [sesi]);
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { pesertaRef.current = peserta; }, [peserta]);
  useEffect(() => { isSubmittingRef.current = isSubmitting; }, [isSubmitting]);
  useEffect(() => { hasilSelesaiRef.current = hasilSelesai; }, [hasilSelesai]);
  useEffect(() => { attemptCountRef.current = attemptCount; }, [attemptCount]);

  // --- CEK LOGIN & ADMIN ROLE & AUTO FETCH SESI AKTIF ---
  useEffect(() => {
    const rawUser = localStorage.getItem('user_siswa');
    if (!rawUser) {
      alert('Silakan login terlebih dahulu untuk mengakses Ulangan Informatika!');
      navigate('/');
      return;
    }

    try {
      const parsed = JSON.parse(rawUser);
      setUser(parsed);
      if (parsed.role === 'admin' || parsed.role_2 === 'pengurus_lab') {
        setIsAdmin(true);
      }
    } catch (e) {
      navigate('/');
    }

    // Cek apakah ada sesi ujian yang sedang aktif / ruang tunggu
    supabase
      .from('ujian_sesi')
      .select('*')
      .in('status', ['waiting', 'starting', 'ongoing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(() => {
        // PIN tidak diisi otomatis agar siswa memasukkan secara mandiri sesuai instruksi
      })
      .catch((err) => console.warn('Cek sesi aktif:', err));
  }, [navigate]);

  // --- AUTO FETCH STATUS REVIEW DARI GAME_CONTROLS & RIWAYAT PENGUMPULAN SISWA ---
  useEffect(() => {
    if (!user?.id) return;

    // 1. Ambil status saklar game_controls tugas_7_review untuk kelas siswa / ALL
    getReviewControlStatus(user.Kelas).then((res) => {
      setIsReviewLocked(res.isLocked);
    });

    // 2. Ambil riwayat pengumpulan tugas 7 siswa jika sudah pernah submit (termasuk dari ujian_jawaban)
    getStudentTugas7Submission(user.id).then((sub) => {
      if (sub) {
        setSubmissionData(sub);
      }
    });

    // 3. Realtime listener perubahan status saklar game_controls tugas_7_review
    const unsubscribe = subscribeReviewControlStatus(({ isLocked, className }) => {
      if (className === 'ALL' || className === user.Kelas) {
        setIsReviewLocked(isLocked);
      }
    });

    return () => unsubscribe();
  }, [user?.id, user?.Kelas]);

  // Handler saat admin memperbarui / membuat token sesi baru di Admin Panel
  const handleSesiUpdatedByAdmin = (updatedSesi) => {
    if (updatedSesi) {
      setSesi(updatedSesi);
    }
  };

  // --- INISIALISASI SOAL UJIAN (ACAK PER SISWA & PERSISTEN DI LOCALSTORAGE) ---
  const initSoalUjian = useCallback((sesiId, userId) => {
    try {
      const storageKey = `tugas7_soal_order_${sesiId || 'default'}_${userId || 'guest'}`;
      const savedOrder = localStorage.getItem(storageKey);

      if (savedOrder) {
        try {
          const parsed = JSON.parse(savedOrder);
          if (Array.isArray(parsed) && parsed.length === SOAL_POOL.length) {
            // Re-hydrate aset gambar dan gambar_fallback dari SOAL_POOL master terbaru
            // Menjamin tidak pernah terjadi gambar pecah / 404 akibat hash usang di localStorage
            const SOAL_MAP = SOAL_POOL.reduce((acc, s) => {
              acc[s.id] = s;
              return acc;
            }, {});
            const rehydrated = parsed.map((p) => ({
              ...p,
              gambar: SOAL_MAP[p.id]?.gambar || p.gambar,
              gambar_fallback: SOAL_MAP[p.id]?.gambar_fallback || p.gambar_fallback,
            }));

            setSoalUjian(rehydrated);
            startTimeRef.current = Date.now();
            return;
          }
        } catch (e) {
          console.warn('Gagal parse cache soal:', e);
        }
      }

      // 1. Acak urutan 50 butir soal dengan Fisher-Yates
      const shuffledQuestions = shuffleSoal(SOAL_POOL);

      // 2. Acak urutan pilihan jawaban A, B, C, D di setiap butir soal
      const randomized = shuffledQuestions.map((s) => ({
        ...s,
        opsi: shuffleOpsi(s.opsi),
      }));

      // Simpan ke localStorage agar urutan soal konsisten jika reload browser
      try {
        localStorage.setItem(storageKey, JSON.stringify(randomized));
      } catch (e) {
        console.warn('Gagal simpan urutan soal ke localStorage:', e);
      }

      setSoalUjian(randomized);
      startTimeRef.current = Date.now();
    } catch (err) {
      console.error('Error inisialisasi soal ujian:', err);
      // Fallback mutlak: gunakan SOAL_POOL langsung agar tidak pernah macet kosong
      setSoalUjian(SOAL_POOL);
    }
  }, []);

  // --- AUTO LOAD SOAL SAAT SESI ONGOING ATAU STARTING ---
  useEffect(() => {
    if (!sesi) return;

    if (sesi.status === 'ongoing' || sesi.status === 'starting') {
      if (soalUjian.length === 0) {
        initSoalUjian(sesi.id, user?.id);
      }

      // Coba masuk fullscreen otomatis saat mulai jika didukung
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {
            // Jika Chrome memblokir karena butuh user gesture, tampilkan overlay prompt
            setNeedsFullscreenPrompt(true);
          });
        }
      } catch (err) {
        console.warn('Gagal request fullscreen otomatis:', err);
        setNeedsFullscreenPrompt(true);
      }
    }
  }, [sesi, soalUjian.length, initSoalUjian, user?.id]);

  // Pantau status fullscreen saat sesi ongoing
  useEffect(() => {
    const handleFsChange = () => {
      if (sesi?.status === 'ongoing' && !hasilSelesai && !isBlocked) {
        setNeedsFullscreenPrompt(!document.fullscreenElement);
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, [sesi?.status, hasilSelesai, isBlocked]);

  // Handler klik tombol user gesture untuk masuk layar penuh (Diizinkan 100% oleh Chrome)
  const handleEnterFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      setNeedsFullscreenPrompt(false);
    } catch (err) {
      console.warn('Gagal masuk fullscreen via user gesture:', err);
      // Jangan blokir siswa jika perangkatnya sama sekali tidak support Fullscreen API
      setNeedsFullscreenPrompt(false);
    }
  };

  // --- REALTIME SUBSCRIPTION SESI UJIAN ---
  useEffect(() => {
    if (!sesi?.id) return;

    const channelId = `live_sesi_t7_${sesi.id}_${Math.random().toString(36).substring(2, 7)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'ujian_sesi',
          filter: `id=eq.${sesi.id}`,
        },
        (payload) => {
          const newStatus = payload.new.status;
          setSesi(payload.new);

          if (newStatus === 'starting') {
            // Jalankan countdown 3.. 2.. 1.. GO!
            startCountdownSequence();
          } else if (newStatus === 'ongoing') {
            setCountdown(null);
          } else if (newStatus === 'finished') {
            // Otomatis kumpulkan ujian saat guru mengakhiri sesi (hanya jika belum disubmit sebelumnya)
            if (!hasilSelesaiRef.current && pesertaRef.current?.status_ujian !== 'submitted') {
              executeFinalSubmit(true);
            }
          }
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [sesi?.id]);

  // --- FETCH & REALTIME DAFTAR PESERTA DI RUANG TUNGGU ---
  const fetchWaitingPeserta = useCallback(async (sesiId) => {
    if (!sesiId) return;
    try {
      const { data, error } = await supabase
        .from('ujian_peserta')
        .select(`
          id,
          siswa_id,
          status_ujian,
          joined_at,
          master_siswa (
            id,
            NAMA,
            Kelas,
            "No Absen",
            foto_profile
          )
        `)
        .eq('sesi_id', sesiId)
        .order('joined_at', { ascending: true });

      if (!error && data) {
        setPesertaWaitingList(data);
        setPesertaCount(data.length);
      }
    } catch (e) {
      console.warn('Gagal fetch waiting peserta:', e);
    }
  }, []);

  useEffect(() => {
    if (sesi?.id) {
      fetchWaitingPeserta(sesi.id);
      const interval = setInterval(() => fetchWaitingPeserta(sesi.id), 3000);

      // Realtime listener untuk pertambahan peserta baru
      const pChannelId = `live_peserta_t7_${sesi.id}_${Math.random().toString(36).substring(2, 7)}`;
      const pChannel = supabase
        .channel(pChannelId)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'ujian_peserta',
            filter: `sesi_id=eq.${sesi.id}`,
          },
          () => {
            fetchWaitingPeserta(sesi.id);
          }
        )
        .subscribe();

      return () => {
        clearInterval(interval);
        supabase.removeChannel(pChannel);
      };
    }
  }, [sesi?.id, fetchWaitingPeserta]);

  // --- COUNTDOWN SEQUENCE (3.. 2.. 1.. GO!) ---
  const startCountdownSequence = () => {
    let count = 3;
    setCountdown(count);
    playBeep(440, 0.1);

    // Pre-load soal di latar belakang saat hitungan mundur berputar
    if (sesi?.id && user?.id) {
      initSoalUjian(sesi.id, user.id);
    }

    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        setCountdown(count);
        playBeep(440, 0.1);
      } else if (count === 0) {
        setCountdown('MULAI!');
        playBeep(880, 0.35);
      } else {
        clearInterval(interval);
        setCountdown(null);

        // Pastikan status lokal berubah menjadi ongoing
        setSesi((prev) => (prev ? { ...prev, status: 'ongoing' } : prev));

        // Pastikan soal terisi
        if (sesi?.id) {
          initSoalUjian(sesi.id, user?.id);
        }

        // Coba masuk fullscreen (jika diizinkan oleh browser)
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {
            setNeedsFullscreenPrompt(true);
          });
        }
      }
    }, 1000);
  };

  // --- SISTEM DETEKSI ANTI-CHEAT (FULLSCREEN, TAB VISIBILITY, WINDOW BLUR & SPLIT-SCREEN) ---
  const handleCheatViolation = useCallback(async (reason = 'umum') => {
    if (sesi?.status !== 'ongoing' || hasilSelesai || isBlocked || isPaused) return;
    if (cheatCooldownRef.current) return;

    cheatCooldownRef.current = true;
    setTimeout(() => {
      cheatCooldownRef.current = false;
    }, 1500); // Debounce 1.5 detik

    setViolationReason(reason);
    playBeep(220, 0.3); // Suara peringatan nada rendah

    const maxPelanggaran = roomConfig.max_pelanggaran || 3;
    const nextCount = cheatCount + 1;
    setCheatCount(nextCount);

    // Sync ke Supabase ujian_peserta
    if (peserta?.id) {
      await supabase
        .from('ujian_peserta')
        .update({
          cheat_count: nextCount,
          status_ujian: nextCount >= maxPelanggaran ? 'blocked' : 'ongoing',
        })
        .eq('id', peserta.id);
    }

    if (nextCount >= maxPelanggaran) {
      setIsBlocked(true);
      setIsPaused(false);
      // Otomatis kumpulkan ujian tanpa popup peringatan browser
      executeFinalSubmit(true);
    } else {
      setIsPaused(true);
    }
  }, [sesi?.status, hasilSelesai, isBlocked, isPaused, cheatCount, peserta?.id, playBeep, roomConfig.max_pelanggaran]);

  // Hook Anti-Cheat Komprehensif:
  // 1. Menutup celah jendela lain di Windows (Smart blur dengan grace period 1 detik / 1000ms)
  // 2. Menutup celah layar belah di Android (Split screen ratio guard < 65%)
  // 3. Tab visibility change & Fullscreen change
  useAntiCheat({
    enabled: sesi?.status === 'ongoing' && !hasilSelesai && !isBlocked && !isPaused,
    isPaused,
    isBlocked,
    blurGracePeriodMs: 1000, // 1 detik toleransi sesuai keputusan pengawas
    cooldownMs: 1500,
    onViolation: handleCheatViolation,
  });

  // --- RESUME FULLSCREEN DARI PAUSE DIALOG ---
  const handleResumeFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (e) {
      console.warn('Gagal resume fullscreen:', e);
    }
    setIsPaused(false);
  };

  // --- JOIN SESI VIA PIN TOKEN ---
  const handleJoinSession = async () => {
    if (!pinInput || pinInput.trim().length === 0) return;

    setPinLoading(true);
    try {
      // 1. Ambil data sesi berdasarkan PIN
      const { data: sesiData, error: sesiError } = await supabase
        .from('ujian_sesi')
        .select('*')
        .eq('pin_ujian', pinInput.trim().toUpperCase())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (sesiError || !sesiData) {
        alert('PIN Ujian salah atau belum diaktifkan oleh Guru Pengawas!');
        setPinLoading(false);
        return;
      }

      // 2. Cek apakah peserta sudah terdaftar di sesi ini
      const { data: existingPeserta } = await supabase
        .from('ujian_peserta')
        .select('*')
        .eq('sesi_id', sesiData.id)
        .eq('siswa_id', user.id)
        .maybeSingle();

      let pesertaAktif = existingPeserta;

      if (!pesertaAktif) {
        // Daftarkan sebagai peserta baru
        const newPesertaPayload = {
          sesi_id: sesiData.id,
          siswa_id: user.id,
          status_ujian: 'ready',
          cheat_count: 0,
          attempt_count: 1,
        };

        let { data: newPeserta, error: insError } = await supabase
          .from('ujian_peserta')
          .insert([newPesertaPayload])
          .select()
          .single();

        // Fallback defensif jika kolom attempt_count belum dibuat di Supabase
        if (insError && (insError.message?.includes('attempt_count') || insError.code === 'PGRST204')) {
          delete newPesertaPayload.attempt_count;
          const retryRes = await supabase
            .from('ujian_peserta')
            .insert([newPesertaPayload])
            .select()
            .single();
          newPeserta = retryRes.data;
          insError = retryRes.error;
        }

        if (insError) throw insError;
        pesertaAktif = newPeserta;
      }

      // Ambil jumlah percobaan (attempt_count) tersimpan dari DB atau localStorage
      let initialAttempt = 1;
      if (pesertaAktif && typeof pesertaAktif.attempt_count === 'number' && pesertaAktif.attempt_count > 0) {
        initialAttempt = pesertaAktif.attempt_count;
      } else {
        try {
          const cachedAttempt = localStorage.getItem(`tugas7_attempt_${sesiData.id}_${user.id}`);
          if (cachedAttempt) {
            const parsed = parseInt(cachedAttempt, 10);
            if (!isNaN(parsed) && parsed > 0) initialAttempt = parsed;
          }
        } catch (e) {}
      }
      setAttemptCount(initialAttempt);
      attemptCountRef.current = initialAttempt;

      // Ambil riwayat jawaban autosave dari localStorage dan DB jika ada
      let restoredAnswers = {};
      try {
        const localCached = localStorage.getItem(`tugas7_jawaban_${sesiData.id}_${user.id}`);
        if (localCached) {
          const parsed = JSON.parse(localCached);
          if (parsed && typeof parsed === 'object') {
            restoredAnswers = { ...parsed };
          }
        }
      } catch (e) {}

      const { data: jawabanData } = await supabase
        .from('ujian_jawaban')
        .select('jawaban_map')
        .eq('peserta_id', pesertaAktif.id)
        .maybeSingle();

      if (jawabanData?.jawaban_map && typeof jawabanData.jawaban_map === 'object') {
        restoredAnswers = { ...restoredAnswers, ...jawabanData.jawaban_map };
      }

      if (Object.keys(restoredAnswers).length > 0) {
        setJawabanSiswa(restoredAnswers);
        jawabanSiswaRef.current = restoredAnswers;
      }

      setSesi(sesiData);
      setPeserta(pesertaAktif);
      setCheatCount(pesertaAktif.cheat_count || 0);
      if (pesertaAktif.status_ujian === 'blocked') {
        setIsBlocked(true);
      }

      // Jika sesi sudah berjalan atau sedang hitungan mundur, siapkan butir soal
      if (sesiData.status === 'ongoing' || sesiData.status === 'starting') {
        initSoalUjian(sesiData.id, user.id);
        if (sesiData.status === 'starting') {
          startCountdownSequence();
        }
      }
    } catch (err) {
      console.error('Error join sesi:', err);
      alert('Terjadi kesalahan saat bergabung ke sesi: ' + err.message);
    } finally {
      setPinLoading(false);
    }
  };

  // --- PILIH JAWABAN (DENGAN AUTOSAVE REALTIME & FUNGSI ATOMIK ANTI-STALE) ---
  const handlePilihJawaban = useCallback((soalId, opsiTeks) => {
    if (isBlocked || isPaused) return;

    setJawabanSiswa((prev) => {
      const updated = { ...prev, [soalId]: opsiTeks };
      jawabanSiswaRef.current = updated;

      // Simpan ke localStorage cadangan instan
      const currentSesi = sesiRef.current;
      const currentUser = userRef.current;
      if (currentSesi?.id && currentUser?.id) {
        try {
          localStorage.setItem(
            `tugas7_jawaban_${currentSesi.id}_${currentUser.id}`,
            JSON.stringify(updated)
          );
        } catch (e) {}
      }

      // Autosave ke Supabase tabel ujian_jawaban
      const currentPeserta = pesertaRef.current;
      if (currentPeserta?.id) {
        supabase
          .from('ujian_jawaban')
          .upsert(
            {
              peserta_id: currentPeserta.id,
              jawaban_map: updated,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'peserta_id' }
          )
          .then(({ error }) => {
            if (error) console.warn('Autosave gagal:', error);
          });
      }

      return updated;
    });

    // Jika tadinya ditandai ragu, hapus tanda ragunya
    setRaguSiswa((prev) => {
      if (!prev[soalId]) return prev;
      const updated = { ...prev };
      delete updated[soalId];
      return updated;
    });
  }, [isBlocked, isPaused]);

  // --- TOGGLE TANDAI RAGU-RAGU ---
  const handleToggleRagu = () => {
    const soal = soalUjian[currentIndex];
    if (!soal) return;

    setRaguSiswa((prev) => {
      const updated = { ...prev };
      if (updated[soal.id]) {
        delete updated[soal.id];
      } else {
        updated[soal.id] = true;
      }
      return updated;
    });
  };

  // --- SUBMIT TRIGGER (MEMBUKA JENDELA MENGAMBANG ALIH-ALIH POPUP CHROME) ---
  const submitJawabanUjian = (isAuto = false, timeExpired = false) => {
    if (isSubmitting) return;

    if (timeExpired) {
      setIsTimeUp(true);
    }

    if (!isAuto) {
      // Buka modal mengambang kustom React (Aman dari trigger blur anti-cheat)
      setShowConfirmSubmitModal(true);
    } else {
      executeFinalSubmit(true, timeExpired);
    }
  };

  // --- EKSEKUSI PENGIRIMAN AKHIR JAWABAN (SCHEMA V2.0 SINKRON KE TUGAS_PENGUMPULAN) ---
  const executeFinalSubmit = async (isAuto = false, timeExpired = false) => {
    // Cegah multi-klik submit yang berjalan bersamaan
    if (isSubmittingRef.current) return;

    if (timeExpired) {
      setIsTimeUp(true);
    }

    setShowConfirmSubmitModal(false);
    setIsSubmitting(true);
    isSubmittingRef.current = true;

    try {
      const currentSesi = sesiRef.current;
      const currentUser = userRef.current;
      const currentPeserta = pesertaRef.current;

      // 1. Ambil jawaban terbaru dari ref penjaga data
      let answersToGrade = { ...jawabanSiswaRef.current };

      // Fallback ke localStorage jika memory kosong
      if (Object.keys(answersToGrade).length === 0 && currentSesi?.id && currentUser?.id) {
        try {
          const cached = localStorage.getItem(`tugas7_jawaban_${currentSesi.id}_${currentUser.id}`);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && typeof parsed === 'object') {
              answersToGrade = parsed;
            }
          }
        } catch (e) {}
      }

      // Fallback ke database ujian_jawaban Supabase jika masih kosong
      if (Object.keys(answersToGrade).length === 0 && currentPeserta?.id) {
        try {
          const { data: dbJawaban } = await supabase
            .from('ujian_jawaban')
            .select('jawaban_map')
            .eq('peserta_id', currentPeserta.id)
            .maybeSingle();
          if (dbJawaban?.jawaban_map && typeof dbJawaban.jawaban_map === 'object') {
            answersToGrade = dbJawaban.jawaban_map;
          }
        } catch (e) {
          console.warn('Gagal ambil cadangan jawaban dari DB:', e);
        }
      }

      // 2. Pastikan susunan butir soal tersedia
      let activeSoalList = soalUjianRef.current;
      if (!activeSoalList || activeSoalList.length === 0) {
        if (currentSesi?.id && currentUser?.id) {
          try {
            const savedOrder = localStorage.getItem(`tugas7_soal_order_${currentSesi.id}_${currentUser.id}`);
            if (savedOrder) {
              const parsed = JSON.parse(savedOrder);
              if (Array.isArray(parsed) && parsed.length === SOAL_POOL.length) {
                activeSoalList = parsed;
              }
            }
          } catch (e) {}
        }
        if (!activeSoalList || activeSoalList.length === 0) {
          activeSoalList = SOAL_POOL;
        }
      }

      // 3. Evaluasi Skor dengan Kunci Jawaban Resmi
      const hasil = hitungNilaiSiswa(answersToGrade, activeSoalList);
      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000);

      // Aturan Batas Nilai Berdasarkan Percobaan (Aturan #4 & Room Control):
      const currentAttempt = attemptCountRef.current || attemptCount || 1;
      const isCapped = currentAttempt > roomConfig.max_pengulangan;
      const rawSkor = hasil.skor;
      // Normalisasi skor terhadap bobot_nilai jika berbeda dari 100
      const scaledRawSkor = Math.round((rawSkor / 100) * roomConfig.bobot_nilai);
      const cappedSkor = isCapped ? Math.min(roomConfig.skor_max_lewat, scaledRawSkor) : scaledRawSkor;

      hasil.rawScore = scaledRawSkor;
      hasil.skor = cappedSkor;
      hasil.persentase = Math.round((cappedSkor / roomConfig.bobot_nilai) * 100);
      hasil.attemptCount = currentAttempt;
      hasil.isCapped = isCapped;
      hasil.isTimeUp = Boolean(timeExpired || isTimeUp);

      // 4. Proteksi Nilai Tertinggi (Math.max) sesuai aturan proyek di AGENTS.md
      let finalSkor = hasil.skor;
      let finalPersentase = hasil.persentase;
      try {
        const { data: existingPengumpulan } = await supabase
          .from('tugas_pengumpulan')
          .select('skor, persentase_skor')
          .eq('tugas_id', TUGAS_7_ID)
          .eq('siswa_id', currentUser.id)
          .maybeSingle();

        if (existingPengumpulan && typeof existingPengumpulan.skor === 'number') {
          if (existingPengumpulan.skor > finalSkor) {
            finalSkor = existingPengumpulan.skor;
            finalPersentase = existingPengumpulan.persentase_skor ?? finalPersentase;
          }
        }
      } catch (e) {
        console.warn('Gagal cek skor lama:', e);
      }

      // 5. Susun Payload Standar Schema v2.0
      const payloadV2 = buildStandardDetailJawaban({
        kodeTugas: TUGAS_7_KODE,
        judulTugas: 'Tugas 7: Ulangan Informatika (Persiapan Tes Sumatif Ganjil)',
        tipeTugas: 'kuis_murni',
        activeStage: 1,
        totalStages: 1,
        timeSpentSeconds: timeSpent,
        attemptCount: currentAttempt,
        skorMaksimal: roomConfig.bobot_nilai,
        skorDiperoleh: finalSkor,
        skorTertinggiDisimpan: finalSkor,
        breakdownSkor: [
          {
            id: 'pilihan_ganda',
            label: 'Soal Pilihan Ganda (50 Butir)',
            skor: finalSkor,
            skor_maks: roomConfig.bobot_nilai,
            status: finalSkor >= roomConfig.kkm ? 'lulus' : 'belum',
          },
        ],
        autoGrading: {
          passed: finalSkor >= roomConfig.kkm,
          kriteria_kktp: roomConfig.kkm,
          total_soal: hasil.totalSoal,
          jumlah_benar: hasil.benar,
          jumlah_salah: hasil.salah,
          jumlah_kosong: hasil.kosong,
          persentase: finalPersentase,
        },
        customState: {
          sesi_id: currentSesi?.id || null,
          pin_ujian: currentSesi?.pin_ujian || null,
          shuffled_soal_order: activeSoalList.map((s) => s.id),
          jawaban_siswa: answersToGrade,
          ragu_siswa: raguSiswa,
          cheat_count: cheatCount,
          attempt_count: currentAttempt,
          raw_score: rawSkor,
          is_capped: isCapped,
          is_time_up: Boolean(timeExpired || isTimeUp),
        },
        isCompleted: true,
      });

      // 6. Simpan ke tabel tugas_pengumpulan (Memicu trigger point_logs & total_points)
      const { error: submitError } = await supabase
        .from('tugas_pengumpulan')
        .upsert(
          {
            tugas_id: TUGAS_7_ID,
            siswa_id: currentUser.id,
            status: 'dinilai',
            skor: finalSkor,
            persentase_skor: finalPersentase,
            detail_jawaban: payloadV2,
            submitted_at: new Date().toISOString(),
            graded_at: new Date().toISOString(),
          },
          { onConflict: 'tugas_id,siswa_id' }
        );

      if (submitError) throw submitError;

      // 7. Update status peserta di ujian_peserta & sinkronkan jawaban terbaru ke ujian_jawaban
      if (currentPeserta?.id) {
        const updatePesertaPayload = {
          status_ujian: isBlocked ? 'blocked' : 'submitted',
          nilai_akhir: finalSkor,
          attempt_count: currentAttempt,
        };

        const updatePesertaPromise = supabase
          .from('ujian_peserta')
          .update(updatePesertaPayload)
          .eq('id', currentPeserta.id)
          .then(async ({ error }) => {
            if (error && (error.message?.includes('attempt_count') || error.code === 'PGRST204')) {
              delete updatePesertaPayload.attempt_count;
              await supabase.from('ujian_peserta').update(updatePesertaPayload).eq('id', currentPeserta.id);
            }
          });

        await Promise.allSettled([
          updatePesertaPromise,
          supabase
            .from('ujian_jawaban')
            .upsert(
              {
                peserta_id: currentPeserta.id,
                jawaban_map: answersToGrade,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'peserta_id' }
            ),
        ]);
      }

      // Keluar dari fullscreen jika selesai
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      setHasilSelesai(hasil);
      hasilSelesaiRef.current = hasil;
      setSubmissionData({
        hasSubmitted: true,
        skor: finalSkor,
        persentase: finalPersentase,
        attemptCount: currentAttempt,
        submittedAt: new Date().toISOString(),
        jawabanSiswa: answersToGrade,
        raguSiswa,
        detailJawaban: payloadV2,
      });
      setShowSelesaiModal(true);
    } catch (err) {
      console.error('Gagal mengirim jawaban:', err);
      alert('Terjadi kendala koneksi saat mengirim jawaban. Silakan coba lagi: ' + err.message);
    } finally {
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  // --- HANDLER PERIKSA & PERBAIKI JAWABAN (TAMBAH PERCOBAAN + 1 & MASUK FULLSCREEN) ---
  const handlePerbaikiJawaban = async () => {
    const currentSesi = sesiRef.current;
    const currentUser = userRef.current;
    const currentPeserta = pesertaRef.current;

    const nextAttempt = (attemptCountRef.current || 1) + 1;
    setAttemptCount(nextAttempt);
    attemptCountRef.current = nextAttempt;

    if (currentSesi?.id && currentUser?.id) {
      try {
        localStorage.setItem(`tugas7_attempt_${currentSesi.id}_${currentUser.id}`, String(nextAttempt));
      } catch (e) {}
    }

    // Sync ke tabel ujian_peserta
    if (currentPeserta?.id) {
      try {
        const updatePayload = {
          attempt_count: nextAttempt,
          status_ujian: 'ongoing',
        };
        const { error } = await supabase
          .from('ujian_peserta')
          .update(updatePayload)
          .eq('id', currentPeserta.id);

        if (error && (error.message?.includes('attempt_count') || error.code === 'PGRST204')) {
          await supabase
            .from('ujian_peserta')
            .update({ status_ujian: 'ongoing' })
            .eq('id', currentPeserta.id);
        }
      } catch (e) {
        console.warn('Gagal update attempt_count di ujian_peserta:', e);
      }
    }

    // Masuk fullscreen kembali otomatis
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      setNeedsFullscreenPrompt(false);
    } catch (err) {
      console.warn('Gagal masuk fullscreen saat perbaiki jawaban:', err);
      setNeedsFullscreenPrompt(true);
    }

    // Tutup modal dan reset tampilan hasil agar kembali ke layar pengerjaan soal
    setShowSelesaiModal(false);
    setHasilSelesai(null);
    hasilSelesaiRef.current = null;
  };

  // Hitung jumlah soal terjawab dan ragu-ragu secara realtime
  const answeredCount = Object.keys(jawabanSiswa).filter(
    (k) => jawabanSiswa[k] !== undefined && jawabanSiswa[k] !== null && jawabanSiswa[k] !== ''
  ).length;
  const raguCount = Object.keys(raguSiswa).filter((k) => Boolean(raguSiswa[k])).length;

  // --- RENDER 1: INPUT PIN JIKA BELUM TERHUBUNG ---
  if (!sesi) {
    return (
      <>
        <TugasUlanganPinInput
          value={pinInput}
          onChange={setPinInput}
          onJoin={handleJoinSession}
          loading={pinLoading}
          siswa={user}
          isAdmin={isAdmin}
          onOpenAdminPanel={() => setShowAdminPanel(true)}
          hasSubmission={Boolean(submissionData?.hasSubmitted)}
          submissionData={submissionData}
          isReviewLocked={isReviewLocked}
          onOpenReview={() => setShowReviewModal(true)}
        />
        {showAdminPanel && (
          <AdminPanelUlanganTugas7
            sesi={sesi}
            onClose={() => setShowAdminPanel(false)}
            onRefreshSesi={handleSesiUpdatedByAdmin}
          />
        )}
        {showReviewModal && (
          <TugasUlanganReviewModal
            isOpen={showReviewModal}
            onClose={() => setShowReviewModal(false)}
            siswa={user}
            submissionData={submissionData}
            jawabanSiswa={submissionData?.jawabanSiswa || jawabanSiswa}
          />
        )}
      </>
    );
  }

  // --- RENDER 2: RUANG TUNGGU JIKA STATUS 'WAITING' ---
  if (sesi?.status === 'waiting') {
    return (
      <>
        <TugasUlanganWaitingRoom
          sesi={sesi}
          pesertaCount={pesertaCount}
          daftarPeserta={pesertaWaitingList}
          siswa={user}
          isAdmin={isAdmin}
          onOpenAdminPanel={() => setShowAdminPanel(true)}
          onStartByAdmin={async () => {
            try {
              const nowIso = new Date().toISOString();
              // 1. Ubah ke starting dan set waktu_mulai untuk memicu countdown di seluruh client
              await supabase.from('ujian_sesi').update({ status: 'starting', waktu_mulai: nowIso }).eq('id', sesi.id);
              // 2. Jadwalkan update ke ongoing dalam 3.5 detik
              setTimeout(async () => {
                await supabase.from('ujian_sesi').update({ status: 'ongoing', waktu_mulai: nowIso }).eq('id', sesi.id);
              }, 3500);
            } catch (e) {
              console.error('Gagal start ulangan oleh admin:', e);
            }
          }}
          hasSubmission={Boolean(submissionData?.hasSubmitted)}
          submissionData={submissionData}
          isReviewLocked={isReviewLocked}
          onOpenReview={() => setShowReviewModal(true)}
        />
        {showAdminPanel && (
          <AdminPanelUlanganTugas7
            sesi={sesi}
            onClose={() => setShowAdminPanel(false)}
            onRefreshSesi={handleSesiUpdatedByAdmin}
          />
        )}
        {showReviewModal && (
          <TugasUlanganReviewModal
            isOpen={showReviewModal}
            onClose={() => setShowReviewModal(false)}
            siswa={user}
            submissionData={submissionData}
            jawabanSiswa={submissionData?.jawabanSiswa || jawabanSiswa}
          />
        )}
      </>
    );
  }

  // --- RENDER 3: COUNTDOWN OVERLAY ---
  if (countdown !== null) {
    return (
      <div className="fixed inset-0 z-[110] bg-blue-600 flex flex-col items-center justify-center text-white">
        <motion.div
          key={countdown}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          className="text-center"
        >
          <span className="text-xl font-black uppercase tracking-widest block mb-4 text-blue-200">
            Ujian Siap Dimulai
          </span>
          <h1 className="text-8xl sm:text-9xl font-black italic tracking-tighter">
            {countdown}
          </h1>
        </motion.div>
      </div>
    );
  }

  // --- RENDER 4: TAMPILAN CBT ULANGAN ONGOING ---
  const currentSoal = soalUjian[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Header CBT */}
      <TugasUlanganHeader
        siswa={user}
        cheatCount={cheatCount}
        maxCheat={roomConfig.max_pelanggaran}
        attemptCount={attemptCount}
        maxAttempt={roomConfig.max_pengulangan}
        skorMaxLewat={roomConfig.skor_max_lewat}
        currentIndex={currentIndex}
        totalSoal={soalUjian.length}
        answeredCount={answeredCount}
        durasiMenit={sesi?.durasi_menit || 80}
        sesiStartTime={sesi?.waktu_mulai || sesi?.created_at}
        sesiId={sesi?.id}
        onTimeUp={() => submitJawabanUjian(true, true)}
        showAsisten={showAsisten}
        onToggleAsisten={() => setShowAsisten((v) => !v)}
        isAdmin={isAdmin}
        onOpenAdminPanel={() => setShowAdminPanel(true)}
      />

      {/* Main Dual-Pane Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kolom Kiri: Kartu Soal & Kisi Navigasi */}
        <section className={`${showAsisten ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-5`}>
          <TugasUlanganQuestionCard
            soal={currentSoal}
            currentIndex={currentIndex}
            totalSoal={soalUjian.length}
            selectedJawab={jawabanSiswa[currentSoal?.id]}
            onPilih={handlePilihJawaban}
            isRagu={Boolean(raguSiswa[currentSoal?.id])}
            onToggleRagu={handleToggleRagu}
            isBlocked={isBlocked}
            isTimeUp={isTimeUp}
            cheatCount={cheatCount}
            onReloadSoal={() => initSoalUjian(sesi?.id, user?.id)}
          />

          <TugasUlanganNavGrid
            totalSoal={soalUjian.length}
            currentIndex={currentIndex}
            onSelectIndex={(idx) => setCurrentIndex(idx)}
            jawabanMap={jawabanSiswa}
            raguMap={raguSiswa}
            soalList={soalUjian}
            onPrev={() => setCurrentIndex((c) => Math.max(0, c - 1))}
            onNext={() => setCurrentIndex((c) => Math.min(soalUjian.length - 1, c + 1))}
            onSubmit={() => submitJawabanUjian(false)}
            isSubmitting={isSubmitting}
          />
        </section>

        {/* Kolom Kanan: Panel Asisten Materi Belajar */}
        {showAsisten && (
          <section className="lg:col-span-4 sticky top-20 self-start">
            <TugasUlanganAsistenPanel
              soal={currentSoal}
              currentIndex={currentIndex}
              isOpen={showAsisten}
              onClose={() => setShowAsisten(false)}
            />
          </section>
        )}
      </main>

      {/* Modal Jeda Peringatan Anti-Cheat */}
      <TugasUlanganPauseDialog
        isOpen={isPaused}
        cheatCount={cheatCount}
        maxCheat={roomConfig.max_pelanggaran}
        reason={violationReason}
        onResumeFullscreen={handleResumeFullscreen}
      />

      {/* Modal Konfirmasi Kirim Jawaban (Jendela Mengambang Anti-Blur) */}
      <ModalKonfirmasiKirim
        isOpen={showConfirmSubmitModal}
        onClose={() => setShowConfirmSubmitModal(false)}
        onConfirm={() => executeFinalSubmit(false)}
        isSubmitting={isSubmitting}
        totalSoal={soalUjian.length}
        answeredCount={answeredCount}
        raguCount={raguCount}
        siswa={user}
      />

      {/* Modal Prompt Masuk Layar Penuh (User Gesture untuk Chrome) */}
      <ModalPromptFullscreen
        isOpen={needsFullscreenPrompt}
        onEnterFullscreen={handleEnterFullscreen}
        namaSiswa={user?.NAMA}
      />

      {/* Modal Perayaan Selesai Ujian */}
      {showSelesaiModal && (
        <TugasUlanganSelesaiModal
          isOpen={showSelesaiModal}
          hasil={hasilSelesai}
          siswa={user}
          attemptCount={attemptCount}
          maxAttempt={roomConfig.max_pengulangan}
          skorMaxLewat={roomConfig.skor_max_lewat}
          isTimeUp={isTimeUp}
          allowRevision={roomConfig.ijinkan_perbaikan && (!isTimeUp || !roomConfig.kunci_saat_waktu_habis)}
          onClose={handlePerbaikiJawaban}
          onPerbaikiJawaban={handlePerbaikiJawaban}
          isReviewLocked={isReviewLocked}
          onOpenReview={() => setShowReviewModal(true)}
        />
      )}

      {/* Modal Review & Pembahasan Jawaban Resmi */}
      {showReviewModal && (
        <TugasUlanganReviewModal
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          siswa={user}
          submissionData={submissionData}
          jawabanSiswa={submissionData?.jawabanSiswa || jawabanSiswa}
        />
      )}

      {/* Admin Panel Modal */}
      {showAdminPanel && (
        <AdminPanelUlanganTugas7
          sesi={sesi}
          onClose={() => setShowAdminPanel(false)}
          onRefreshSesi={handleSesiUpdatedByAdmin}
        />
      )}
    </div>
  );
}
