import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Lightbulb,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Award,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  RotateCcw,
  Layers,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { SOAL_POOL } from './soal_pool';
import { getStudentTugas7Submission } from '../../../../services/tugas7ReviewService';

// Komponen SVG Grafik Lingkaran (Circular Donut Chart) Benar vs Salah vs Kosong
function DonutChartNilai({ benar = 0, salah = 0, kosong = 0, total = 50, skor = 0, isLulus = false }) {
  const radius = 54;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~339.29

  const safeTotal = total > 0 ? total : 50;
  const lenBenar = (benar / safeTotal) * circumference;
  const lenSalah = (salah / safeTotal) * circumference;
  const lenKosong = (kosong / safeTotal) * circumference;

  const offsetBenar = 0;
  const offsetSalah = -lenBenar;
  const offsetKosong = -(lenBenar + lenSalah);

  return (
    <div className="relative w-36 h-36 sm:w-40 sm:h-40 shrink-0 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90 drop-shadow-lg" viewBox="0 0 140 140">
        {/* Lingkaran Background Track */}
        <circle
          cx="70"
          cy="70"
          r={radius}
          stroke="#1e293b"
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Busur Hijau: Jawaban Benar */}
        {benar > 0 && (
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke="#10b981"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${lenBenar} ${circumference - lenBenar}`}
            strokeDashoffset={offsetBenar}
            strokeLinecap="butt"
          />
        )}

        {/* Busur Merah: Jawaban Salah */}
        {salah > 0 && (
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke="#f43f5e"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${lenSalah} ${circumference - lenSalah}`}
            strokeDashoffset={offsetSalah}
            strokeLinecap="butt"
          />
        )}

        {/* Busur Abu-Abu: Kosong / Tidak Dijawab */}
        {kosong > 0 && (
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke="#64748b"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${lenKosong} ${circumference - lenKosong}`}
            strokeDashoffset={offsetKosong}
            strokeLinecap="butt"
          />
        )}
      </svg>

      {/* Konten Tengah Grafik Lingkaran */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none">
          Skor
        </span>
        <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white leading-none my-0.5">
          <span className={isLulus ? 'text-emerald-400' : 'text-amber-400'}>{skor}</span>
        </div>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
          / 100
        </span>
      </div>
    </div>
  );
}

export default function TugasUlanganReviewModal({
  isOpen = false,
  onClose,
  siswa,
  submissionData: initialSubmissionData,
  jawabanSiswa: initialJawabanSiswa = {},
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'wrong' | 'correct'
  const [expandedMateri, setExpandedMateri] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // State data jawaban yang aktif (dimuat dari ujian_jawaban)
  const [activeSubmission, setActiveSubmission] = useState(initialSubmissionData);
  const [activeAnswers, setActiveAnswers] = useState(initialJawabanSiswa);

  // Ambil data jawaban terbaru langsung dari tabel public.ujian_jawaban via service
  const refreshFromUjianJawaban = useCallback(async () => {
    if (!siswa?.id) return;
    setLoadingData(true);
    try {
      const res = await getStudentTugas7Submission(siswa.id);
      if (res) {
        setActiveSubmission(res);
        if (res.jawabanSiswa && Object.keys(res.jawabanSiswa).length > 0) {
          setActiveAnswers(res.jawabanSiswa);
        }
      }
    } catch (e) {
      console.warn('Gagal refresh ujian_jawaban:', e);
    } finally {
      setLoadingData(false);
    }
  }, [siswa?.id]);

  useEffect(() => {
    if (isOpen) {
      refreshFromUjianJawaban();
    }
  }, [isOpen, refreshFromUjianJawaban]);

  // Evaluasi seluruh 50 butir soal berdasarkan activeAnswers
  const evaluatedQuestions = useMemo(() => {
    return SOAL_POOL.map((soal, idx) => {
      const jawabanUser = activeAnswers[soal.id] || null;
      const isCorrect = jawabanUser === soal.kunci;
      const isEmpty = !jawabanUser;
      const isWrong = !isEmpty && !isCorrect;

      return {
        ...soal,
        indexDisplay: idx + 1,
        indexZero: idx,
        jawabanUser,
        statusHasil: isCorrect ? 'correct' : isEmpty ? 'empty' : 'wrong',
        gambarUrl: soal.gambar || null,
        gambarFallback: soal.gambar_fallback || null,
      };
    });
  }, [activeAnswers]);

  // Statistik Ringkasan Hasil
  const stats = useMemo(() => {
    let benar = 0;
    let salah = 0;
    let kosong = 0;

    evaluatedQuestions.forEach((q) => {
      if (q.statusHasil === 'correct') benar++;
      else if (q.statusHasil === 'wrong') salah++;
      else kosong++;
    });

    const total = evaluatedQuestions.length || 50;
    const skorHitung = Math.round((benar / total) * 100);
    const skorFinal = activeSubmission?.skor ?? skorHitung;

    return {
      total,
      benar,
      salah,
      kosong,
      skorFinal,
      isLulus: skorFinal >= 75,
      akurasi: Math.round((benar / total) * 100),
      attemptCount: activeSubmission?.attemptCount || 1,
      source: activeSubmission?.source || 'ujian_jawaban',
    };
  }, [evaluatedQuestions, activeSubmission]);

  // Daftar nomor soal yang salah untuk pintas lompat
  const wrongIndices = useMemo(() => {
    return evaluatedQuestions
      .filter((q) => q.statusHasil === 'wrong')
      .map((q) => q.indexZero);
  }, [evaluatedQuestions]);

  // Tombol pintas: Lompat ke soal salah berikutnya
  const handleJumpNextWrong = () => {
    if (wrongIndices.length === 0) return;
    const nextWrong = wrongIndices.find((idx) => idx > currentIndex);
    if (nextWrong !== undefined) {
      setCurrentIndex(nextWrong);
    } else {
      // Putar balik ke soal salah pertama
      setCurrentIndex(wrongIndices[0]);
    }
  };

  // Navigasi keyboard (Arrow Left / Right & Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && currentIndex < SOAL_POOL.length - 1) {
        setCurrentIndex((c) => c + 1);
      }
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((c) => c - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, onClose]);

  // Reset accordion materi saat ganti soal
  useEffect(() => {
    setExpandedMateri(false);
  }, [currentIndex]);

  // Soal yang sedang aktif ditampilkan (1 soal)
  const currentSoal = evaluatedQuestions[currentIndex] || evaluatedQuestions[0];
  const isCurrentCorrect = currentSoal?.statusHasil === 'correct';
  const isCurrentWrong = currentSoal?.statusHasil === 'wrong';
  const isCurrentEmpty = currentSoal?.statusHasil === 'empty';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] bg-slate-950/95 backdrop-blur-2xl flex flex-col text-white font-sans overflow-hidden">
        {/* TOP BAR APP HEADER */}
        <header className="shrink-0 bg-slate-900/95 border-b border-slate-800 px-4 py-3 sm:px-6 flex items-center justify-between gap-3 shadow-xl z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-white shadow-md shadow-blue-500/20 shrink-0">
              <BookOpen size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-md">
                  Kunci &amp; Pembahasan
                </span>
                <span className="text-xs text-slate-400 hidden sm:inline">• Tugas 7</span>
              </div>
              <h1 className="text-sm sm:text-base font-black text-white truncate">
                Review Jawaban Ulangan Informatika (1 Soal per Tampilan)
              </h1>
            </div>
          </div>

          {/* Profil Siswa & Tombol Tutup */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-white truncate max-w-[150px]">
                {siswa?.NAMA || 'Siswa Spendaraja'}
              </p>
              <p className="text-[10px] text-slate-400">
                Kelas {siswa?.Kelas || '7'} • Absen {siswa?.No_Absen || siswa?.['No Absen'] || '—'}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 sm:p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 hover:text-white transition cursor-pointer border border-slate-700 flex items-center gap-1.5 text-xs font-bold"
              title="Tutup Pembahasan (ESC)"
            >
              <X size={18} />
              <span className="hidden sm:inline">Tutup</span>
            </button>
          </div>
        </header>

        {/* BODY UTAMA DUAL SECTION: ATAS (RINGKASAN & MAP) | BAWAH (1 SOAL AKTIF) */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 max-w-5xl w-full mx-auto space-y-4 custom-scrollbar">
          
          {/* 1. SECTION GRAFIK LINGKARAN & STATISTIK SKOR */}
          <section className="bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-3xl shadow-xl">
            <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 justify-between">
              
              {/* Kolom Kiri: SVG Grafik Lingkaran Donut */}
              <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                <DonutChartNilai
                  benar={stats.benar}
                  salah={stats.salah}
                  kosong={stats.kosong}
                  total={stats.total}
                  skor={stats.skorFinal}
                  isLulus={stats.isLulus}
                />

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                      Grafik Capaian
                    </span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                      stats.isLulus
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}>
                      {stats.isLulus ? 'Tuntas KKTP' : 'Perlu Bimbingan'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Nilai Resmi: <strong className="text-white font-mono text-sm">{stats.skorFinal} / 100</strong>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Akurasi: <strong className="text-sky-400">{stats.akurasi}%</strong> • Percobaan ke-{stats.attemptCount}
                  </p>
                  <div className="pt-1 flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Sumber: tabel <code className="text-blue-300 font-bold">public.ujian_jawaban</code></span>
                  </div>
                </div>
              </div>

              {/* Kolom Kanan: Rincian 3 Kartu (Benar, Salah, Kosong) */}
              <div className="w-full md:w-auto flex-1 grid grid-cols-3 gap-2.5 sm:gap-3 text-xs">
                {/* Kartu Benar */}
                <div className="bg-emerald-950/40 p-3 rounded-2xl border border-emerald-500/40 text-center space-y-0.5">
                  <div className="flex items-center justify-center gap-1 text-emerald-400 font-bold text-[11px]">
                    <CheckCircle2 size={13} /> Benar
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-300">
                    {stats.benar}
                  </div>
                  <span className="text-[10px] text-emerald-400/80 font-bold">
                    +{stats.benar * 2} Poin
                  </span>
                </div>

                {/* Kartu Salah (Highlight Khusus) */}
                <div className="bg-rose-950/40 p-3 rounded-2xl border border-rose-500/50 text-center space-y-0.5 shadow-md shadow-rose-950/30">
                  <div className="flex items-center justify-center gap-1 text-rose-400 font-bold text-[11px]">
                    <XCircle size={13} /> Salah
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-rose-300">
                    {stats.salah}
                  </div>
                  <span className="text-[10px] text-rose-400/80 font-bold">
                    0 Poin
                  </span>
                </div>

                {/* Kartu Kosong */}
                <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800 text-center space-y-0.5">
                  <div className="flex items-center justify-center gap-1 text-slate-400 font-bold text-[11px]">
                    <AlertCircle size={13} /> Kosong
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-slate-300">
                    {stats.kosong}
                  </div>
                  <span className="text-[10px] text-slate-500 font-bold">
                    0 Poin
                  </span>
                </div>
              </div>

            </div>
          </section>

          {/* 2. SECTION PETA NOMOR SOAL (MAP SOAL 1 - 50) */}
          <section className="bg-slate-900/90 border border-slate-800 p-4 rounded-3xl shadow-lg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-blue-400" />
                <h3 className="text-xs font-black uppercase tracking-wider text-white">
                  Peta Nomor Soal (1 - 50)
                </h3>
              </div>

              {/* Legend & Filter Cepat */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                    filterMode === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Semua (50)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterMode('wrong');
                    if (wrongIndices.length > 0) setCurrentIndex(wrongIndices[0]);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer flex items-center gap-1 ${
                    filterMode === 'wrong'
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                      : 'bg-rose-950/50 text-rose-400 border border-rose-500/30 hover:bg-rose-900/60'
                  }`}
                >
                  <XCircle size={12} />
                  <span>Salah Saja ({stats.salah})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('correct')}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer flex items-center gap-1 ${
                    filterMode === 'correct'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-900/60'
                  }`}
                >
                  <CheckCircle2 size={12} />
                  <span>Benar Saja ({stats.benar})</span>
                </button>
              </div>
            </div>

            {/* Grid 50 Kotak Map Soal (Warna Merah untuk Salah, Hijau untuk Benar) */}
            <div className="flex flex-wrap gap-1.5 max-h-36 sm:max-h-44 overflow-y-auto p-1 custom-scrollbar">
              {evaluatedQuestions.map((q, idx) => {
                const isSelected = idx === currentIndex;
                const isCorrect = q.statusHasil === 'correct';
                const isWrong = q.statusHasil === 'wrong';
                const isEmpty = q.statusHasil === 'empty';

                // Jika filter aktif dan soal tidak cocok, sembunyikan atau redupkan
                if (filterMode === 'wrong' && !isWrong) return null;
                if (filterMode === 'correct' && !isCorrect) return null;

                // Styling Kotak Map Soal:
                // SALAH -> MERAH TERANG (Sesuai instruksi: 'kalau salah warna merah')
                // BENAR -> HIJAU TERANG
                let boxStyle = 'bg-slate-800 text-slate-400 border border-slate-700';
                if (isWrong) {
                  boxStyle = 'bg-rose-600 text-white border-2 border-rose-400 shadow-sm shadow-rose-950 font-black';
                } else if (isCorrect) {
                  boxStyle = 'bg-emerald-600 text-white border-2 border-emerald-400 shadow-sm shadow-emerald-950 font-black';
                }

                if (isSelected) {
                  boxStyle += ' ring-4 ring-amber-400 ring-offset-2 ring-offset-slate-900 scale-110 z-10';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-8 h-8 rounded-xl font-mono text-xs flex items-center justify-center transition-all cursor-pointer ${boxStyle}`}
                    title={`Soal #${q.indexDisplay} • ${isCorrect ? 'BENAR' : isWrong ? 'SALAH' : 'KOSONG'}`}
                  >
                    {q.indexDisplay}
                  </button>
                );
              })}
            </div>

            {/* Keterangan Warna Map */}
            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-1">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-emerald-600 border border-emerald-400 inline-block" />
                  <span>Jawaban Benar</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-rose-600 border border-rose-400 inline-block" />
                  <strong className="text-rose-400">Jawaban Salah</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-slate-800 border border-slate-700 inline-block" />
                  <span>Kosong</span>
                </span>
              </div>
              <span className="text-slate-500 italic hidden sm:inline">
                Gunakan panah &larr; &rarr; pada keyboard untuk pindah soal
              </span>
            </div>
          </section>

          {/* 3. SECTION TAMPILAN 1 SOAL UTAMA (SINGLE QUESTION CARD VIEW) */}
          {currentSoal ? (
            <article className={`bg-slate-900 border-2 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 transition-all ${
              isCurrentCorrect
                ? 'border-emerald-500/50 shadow-emerald-950/20'
                : isCurrentWrong
                ? 'border-rose-500/60 shadow-rose-950/30'
                : 'border-slate-800'
            }`}>
              
              {/* Header Kartu Soal */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-2xl bg-blue-600 font-mono font-black text-sm text-white flex items-center justify-center shadow-md shadow-blue-500/30">
                    {currentSoal.indexDisplay}
                  </span>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Soal Nomor {currentSoal.indexDisplay} dari 50
                    </span>
                    <span className="text-xs font-black text-blue-300">
                      {currentSoal.kategori || 'Informatika'}
                    </span>
                  </div>
                </div>

                {/* Badge Status Hasil Soal Ini */}
                <div>
                  {isCurrentCorrect && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      <CheckCircle2 size={16} className="text-emerald-400" />
                      <span>Jawaban Kamu BENAR (+2 Poin)</span>
                    </span>
                  )}
                  {isCurrentWrong && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                      <XCircle size={16} className="text-rose-400" />
                      <span>Jawaban Kamu SALAH (0 Poin)</span>
                    </span>
                  )}
                  {isCurrentEmpty && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-slate-800 text-slate-400 border border-slate-700">
                      <AlertCircle size={16} />
                      <span>Tidak Dijawab (0 Poin)</span>
                    </span>
                  )}
                </div>
              </div>

              {/* BANNER NOTIFIKASI KASIH TAHU SALAHNYA DI MANA */}
              {isCurrentWrong && (
                <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 flex items-start gap-3">
                  <XCircle size={18} className="text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-rose-300">
                      Kesalahan Jawaban Terdeteksi:
                    </p>
                    <p className="text-[11px] text-rose-200/90 leading-relaxed">
                      Kamu memilih opsi: <strong className="text-white underline">{currentSoal.jawabanUser || '—'}</strong>.
                      <br />
                      Kunci jawaban resmi yang benar adalah: <strong className="text-emerald-300 font-bold">{currentSoal.kunci}</strong>.
                    </p>
                  </div>
                </div>
              )}

              {/* Gambar Soal (Jika ada) */}
              {currentSoal.gambarUrl && (
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex justify-center">
                  <img
                    src={currentSoal.gambarUrl}
                    alt={`Diagram Soal ${currentSoal.indexDisplay}`}
                    className="max-h-64 max-w-full rounded-xl object-contain shadow-lg"
                    onError={(e) => {
                      if (currentSoal.gambarFallback && e.target.src !== currentSoal.gambarFallback) {
                        e.target.src = currentSoal.gambarFallback;
                      }
                    }}
                  />
                </div>
              )}

              {/* Teks Pertanyaan */}
              <div className="text-base sm:text-lg font-semibold text-slate-100 leading-relaxed">
                {currentSoal.teks}
              </div>

              {/* DAFTAR OPSI PILIHAN JAWABAN (A, B, C, D) */}
              <div className="space-y-2.5 pt-1">
                {currentSoal.opsi?.map((opsiText, optIdx) => {
                  const huruf = ['A', 'B', 'C', 'D'][optIdx] || String(optIdx + 1);
                  const isKunci = opsiText === currentSoal.kunci;
                  const isSelected = opsiText === currentSoal.jawabanUser;

                  // Styling status per opsi
                  let cardStyle = 'bg-slate-950/70 border-slate-800 text-slate-300';
                  let badgeNode = null;

                  if (isSelected && isKunci) {
                    // Jawaban Kamu dan BENAR
                    cardStyle = 'bg-emerald-950/80 border-2 border-emerald-500 text-emerald-100 ring-2 ring-emerald-500/50 shadow-md shadow-emerald-950/40';
                    badgeNode = (
                      <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-black uppercase text-emerald-300 bg-emerald-500/20 px-3 py-1 rounded-lg border border-emerald-500/40">
                        <CheckCircle2 size={14} className="text-emerald-400" />
                        <span>Jawaban Kamu (Benar)</span>
                      </span>
                    );
                  } else if (isSelected && !isKunci) {
                    // Jawaban Kamu tapi SALAH (KASIH TAHU SALAH DI SINI)
                    cardStyle = 'bg-rose-950/85 border-2 border-rose-500 text-rose-100 ring-2 ring-rose-500/60 shadow-md shadow-rose-950/40';
                    badgeNode = (
                      <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-black uppercase text-rose-300 bg-rose-500/25 px-3 py-1 rounded-lg border border-rose-500/50 animate-pulse">
                        <XCircle size={14} className="text-rose-400" />
                        <span>Jawaban Kamu (Salah)</span>
                      </span>
                    );
                  } else if (!isSelected && isKunci) {
                    // Kunci Jawaban Resmi yang Seharusnya
                    cardStyle = 'bg-blue-950/60 border-2 border-emerald-500/80 text-emerald-200 ring-2 ring-emerald-500/40 shadow-md';
                    badgeNode = (
                      <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-black uppercase text-amber-300 bg-amber-500/20 px-3 py-1 rounded-lg border border-amber-500/40">
                        <Sparkles size={14} className="text-amber-400" />
                        <span>Kunci Jawaban yang Benar</span>
                      </span>
                    );
                  }

                  return (
                    <div
                      key={optIdx}
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-wrap items-center gap-3 text-sm font-medium ${cardStyle}`}
                    >
                      <span className={`w-7 h-7 rounded-xl font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                        isKunci
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {huruf}
                      </span>
                      <span className="flex-1 min-w-[200px] leading-snug">{opsiText}</span>
                      {badgeNode}
                    </div>
                  );
                })}
              </div>

              {/* KOTAK PEMBAHASAN RESMI GURU */}
              {currentSoal.pembahasan && (
                <div className="bg-blue-950/40 border border-blue-800/70 rounded-2xl p-4 sm:p-5 space-y-2 mt-4 shadow-inner">
                  <div className="flex items-center gap-2 text-blue-300 font-bold text-xs uppercase tracking-wider">
                    <Lightbulb size={17} className="text-amber-400 shrink-0" />
                    <span>Pembahasan &amp; Kunci Konsep</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                    {currentSoal.pembahasan}
                  </p>
                </div>
              )}

              {/* ACCORDION BAHAN BACAAN TEORI PENDAMPING */}
              {currentSoal.bahan_bacaan && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setExpandedMateri(!expandedMateri)}
                    className="w-full bg-slate-950/80 hover:bg-slate-950 border border-slate-800 rounded-2xl p-3 sm:p-3.5 flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen size={15} className="text-indigo-400" />
                      <span>Pelajari Teori: {currentSoal.bahan_bacaan.judul}</span>
                    </span>
                    <span className="text-[11px] text-blue-400 flex items-center gap-1 font-mono">
                      {expandedMateri ? 'Sembunyikan' : 'Buka Teori Pendamping'}
                      {expandedMateri ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </span>
                  </button>

                  {expandedMateri && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-slate-950/95 border border-slate-800 rounded-2xl p-4 mt-2 text-xs text-slate-300 leading-relaxed space-y-2"
                    >
                      <h4 className="font-black text-white text-xs text-indigo-300 flex items-center gap-1.5">
                        <BookOpen size={13} /> {currentSoal.bahan_bacaan.judul}
                      </h4>
                      <p className="text-slate-400 text-xs leading-relaxed">
                        {currentSoal.bahan_bacaan.konten}
                      </p>
                    </motion.div>
                  )}
                </div>
              )}

              {/* NAVIGASI 1 SOAL BAWAH (SEBELUMNYA & SELANJUTNYA) */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((c) => Math.max(0, c - 1))}
                  disabled={currentIndex === 0}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold text-slate-200 transition flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <ChevronLeft size={16} />
                  <span>Soal Sebelumnya</span>
                </button>

                {/* Tombol Lompat ke Soal Salah Berikutnya jika ada */}
                {wrongIndices.length > 0 && (
                  <button
                    type="button"
                    onClick={handleJumpNextWrong}
                    className="px-4 py-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 active:scale-95 text-xs font-black text-white transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-rose-950/50"
                  >
                    <XCircle size={14} />
                    <span>Lompat ke Soal Salah Berikutnya</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setCurrentIndex((c) => Math.min(SOAL_POOL.length - 1, c + 1))}
                  disabled={currentIndex === SOAL_POOL.length - 1}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-black text-white transition flex items-center gap-2 cursor-pointer active:scale-95 shadow-md shadow-blue-600/30"
                >
                  <span>Soal Berikutnya</span>
                  <ChevronRight size={16} />
                </button>
              </div>

            </article>
          ) : (
            <div className="text-center py-12 text-slate-500">Memuat butir soal...</div>
          )}

          {/* FOOTER TOMBOL SELESAI */}
          <div className="py-4 text-center">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs sm:text-sm rounded-2xl transition shadow-lg shadow-blue-600/30 cursor-pointer active:scale-95 inline-flex items-center gap-2"
            >
              <CheckCircle2 size={16} />
              <span>Selesai Meninjau Pembahasan</span>
            </button>
          </div>

        </div>
      </div>
    </AnimatePresence>
  );
}
