// src/components/SAS/StatusPenilaianKelas.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../../lib/supabaseClient';
import {
  BarChart3, Eye, EyeOff, RefreshCw, CheckCircle2, Clock,
  Search, ChevronDown, ChevronUp, Users, UserCheck, Image as ImageIcon,
  Edit3, Sparkles, Bot, CheckCheck
} from 'lucide-react';
import {
  KELAS_7_LIST,
  normalizeKelas7,
  computeSasRecordSummary,
  getSasRecordStatus
} from '../../utils/sasGradingHelper';
import ModalPreviewNilaiSas from './ModalPreviewNilaiSas';
import BatchAiGraderModal from './BatchAiGraderModal';

export default function StatusPenilaianKelas({ mapel = 'Informatika', onSelectStudentForGrading = null }) {
  const [isVisible, setIsVisible] = useState(() => {
    try {
      const saved = localStorage.getItem('sas_status_panel_visible');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [loading, setLoading] = useState(true);
  const [siswaList, setSiswaList] = useState([]);
  const [sasMap, setSasMap] = useState({}); // key: siswa_id -> sas_2026 record

  // State interaksi detail per kelas
  const [selectedKelas, setSelectedKelas] = useState(null); // '7.1' .. '7.11'
  const [statusFilter, setStatusFilter] = useState('semua'); // 'semua' | 'sudah' | 'ai_terkoreksi' | 'foto_tersimpan' | 'belum'
  const [searchStudent, setSearchStudent] = useState('');

  // Modal preview nilai & Modal Batch AI 1 Kelas
  const [previewTarget, setPreviewTarget] = useState(null); // { siswa, sasRecord }
  const [batchAiKelas, setBatchAiKelas] = useState(null); // '7.1' .. '7.11' | null

  const toggleVisibility = () => {
    const next = !isVisible;
    setIsVisible(next);
    try {
      localStorage.setItem('sas_status_panel_visible', JSON.stringify(next));
    } catch {
      // Abaikan jika storage penuh
    }
  };

  // Ambil seluruh data siswa Kelas 7 (pagination 1000+ baris) & nilai sas_2026
  const fetchProgressData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Paginasi master_siswa agar >1000 baris terbaca tuntas
      let allSiswa = [];
      let from = 0;
      const step = 1000;
      while (true) {
        const { data, error } = await supabase
          .from('master_siswa')
          .select('id, NAMA, Kelas, "No Absen"')
          .range(from, from + step - 1);

        if (error) throw error;
        if (!data || data.length === 0) break;
        allSiswa = allSiswa.concat(data);
        if (data.length < step) break;
        from += step;
      }

      // Filter khusus kelas 7.1 s.d. 7.11
      const grade7Students = allSiswa.filter((s) => {
        const norm = normalizeKelas7(s.Kelas);
        return KELAS_7_LIST.includes(norm);
      });

      // 2. Paginasi sas_2026 untuk mapel aktif
      let allSas = [];
      let sasFrom = 0;
      while (true) {
        const { data, error } = await supabase
          .from('sas_2026')
          .select('*')
          .eq('mata_pelajaran', mapel)
          .range(sasFrom, sasFrom + step - 1);

        if (error) throw error;
        if (!data || data.length === 0) break;
        allSas = allSas.concat(data);
        if (data.length < step) break;
        sasFrom += step;
      }

      const recordBySiswa = {};
      allSas.forEach((row) => {
        if (row.siswa_id) {
          recordBySiswa[row.siswa_id] = row;
        }
      });

      setSiswaList(grade7Students);
      setSasMap(recordBySiswa);
    } catch (err) {
      console.error('Gagal memuat status penilaian SAS:', err);
    } finally {
      setLoading(false);
    }
  }, [mapel]);

  useEffect(() => {
    fetchProgressData();

    const handleSaved = () => fetchProgressData();
    window.addEventListener('sas-nilai-updated', handleSaved);

    const channel = supabase
      .channel(`sas_status_${Math.random().toString(36).slice(2, 7)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sas_2026' }, () => {
        fetchProgressData();
      })
      .subscribe();

    return () => {
      window.removeEventListener('sas-nilai-updated', handleSaved);
      supabase.removeChannel(channel);
    };
  }, [fetchProgressData]);

  // Statistik 3-tahap per kelas (7.1 - 7.11) dan total keseluruhan
  const stats = useMemo(() => {
    const byClass = {};
    KELAS_7_LIST.forEach((k) => {
      byClass[k] = {
        kelas: k,
        students: [],
        total: 0,
        sudah: 0,
        aiTerkoreksi: 0,
        fotoSiap: 0,
        belum: 0,
        persenSudah: 0,
        persenAi: 0,
        persenFotoSiap: 0,
        persenBelum: 100,
        rataRata: null
      };
    });

    siswaList.forEach((siswa) => {
      const k = normalizeKelas7(siswa.Kelas);
      if (!byClass[k]) return;

      const sasRecord = sasMap[siswa.id] || null;
      const gradingStatus = getSasRecordStatus(sasRecord); // 'sudah' | 'ai_terkoreksi' | 'foto_tersimpan' | 'belum'
      const summary = sasRecord ? computeSasRecordSummary(sasRecord) : null;

      byClass[k].students.push({
        siswa,
        sasRecord,
        summary,
        gradingStatus,
        isGraded: gradingStatus === 'sudah' || gradingStatus === 'ai_terkoreksi'
      });
    });

    let totalSemua = 0;
    let sudahSemua = 0;
    let aiTerkoreksiSemua = 0;
    let fotoSiapSemua = 0;

    KELAS_7_LIST.forEach((k) => {
      const cls = byClass[k];
      cls.students.sort((a, b) => {
        const absA = parseInt(a.siswa['No Absen'], 10) || 999;
        const absB = parseInt(b.siswa['No Absen'], 10) || 999;
        if (absA !== absB) return absA - absB;
        return (a.siswa.NAMA || '').localeCompare(b.siswa.NAMA || '');
      });

      cls.total = cls.students.length;
      cls.sudah = cls.students.filter((st) => st.gradingStatus === 'sudah').length;
      cls.aiTerkoreksi = cls.students.filter((st) => st.gradingStatus === 'ai_terkoreksi').length;
      cls.fotoSiap = cls.students.filter((st) => st.gradingStatus === 'foto_tersimpan').length;
      cls.belum = cls.total - cls.sudah - cls.aiTerkoreksi - cls.fotoSiap;

      cls.persenSudah = cls.total > 0 ? Math.round((cls.sudah / cls.total) * 1000) / 10 : 0;
      cls.persenAi = cls.total > 0 ? Math.round((cls.aiTerkoreksi / cls.total) * 1000) / 10 : 0;
      cls.persenFotoSiap = cls.total > 0 ? Math.round((cls.fotoSiap / cls.total) * 1000) / 10 : 0;
      cls.persenBelum = cls.total > 0 ? Math.round(((cls.total - cls.sudah) / cls.total) * 1000) / 10 : 0;

      const gradedValues = cls.students
        .filter((st) => st.isGraded && st.summary)
        .map((st) => st.summary.nilaiAkhir);
      if (gradedValues.length > 0) {
        const sum = gradedValues.reduce((acc, v) => acc + v, 0);
        cls.rataRata = Math.round((sum / gradedValues.length) * 10) / 10;
      }

      totalSemua += cls.total;
      sudahSemua += cls.sudah;
      aiTerkoreksiSemua += cls.aiTerkoreksi;
      fotoSiapSemua += cls.fotoSiap;
    });

    const belumSemua = totalSemua - sudahSemua - aiTerkoreksiSemua - fotoSiapSemua;
    const persenSudahSemua = totalSemua > 0 ? Math.round((sudahSemua / totalSemua) * 1000) / 10 : 0;
    const persenAiSemua = totalSemua > 0 ? Math.round((aiTerkoreksiSemua / totalSemua) * 1000) / 10 : 0;
    const persenFotoSiapSemua = totalSemua > 0 ? Math.round((fotoSiapSemua / totalSemua) * 1000) / 10 : 0;
    const persenBelumSemua = totalSemua > 0 ? Math.round(((totalSemua - sudahSemua) / totalSemua) * 1000) / 10 : 0;

    return {
      byClass,
      totalSemua,
      sudahSemua,
      aiTerkoreksiSemua,
      fotoSiapSemua,
      belumSemua,
      persenSudahSemua,
      persenAiSemua,
      persenFotoSiapSemua,
      persenBelumSemua
    };
  }, [siswaList, sasMap]);

  // Daftar siswa untuk kelas terpilih (dengan filter 4-status & pencarian)
  const activeClassDetail = useMemo(() => {
    if (!selectedKelas || !stats.byClass[selectedKelas]) return null;
    const cls = stats.byClass[selectedKelas];
    const term = searchStudent.toLowerCase().trim();

    const filteredStudents = cls.students.filter((item) => {
      if (statusFilter === 'sudah' && item.gradingStatus !== 'sudah') return false;
      if (statusFilter === 'ai_terkoreksi' && item.gradingStatus !== 'ai_terkoreksi') return false;
      if (statusFilter === 'foto_tersimpan' && item.gradingStatus !== 'foto_tersimpan') return false;
      if (statusFilter === 'belum' && item.gradingStatus !== 'belum') return false;

      if (term) {
        const nama = (item.siswa.NAMA || '').toLowerCase();
        const abs = String(item.siswa['No Absen'] || '');
        return nama.includes(term) || abs === term;
      }
      return true;
    });

    return {
      ...cls,
      filteredStudents
    };
  }, [selectedKelas, stats, statusFilter, searchStudent]);

  // Helper mulai validasi cepat pada kelas terpilih (lompat ke siswa belum tervalidasi pertama)
  const handleStartValidationQueueForClass = (clsDetail) => {
    if (!clsDetail || !onSelectStudentForGrading) return;
    const firstTarget =
      clsDetail.students.find((s) => s.gradingStatus === 'ai_terkoreksi') ||
      clsDetail.students.find((s) => s.gradingStatus === 'foto_tersimpan') ||
      clsDetail.students[0];
    if (firstTarget) {
      onSelectStudentForGrading({
        siswa: firstTarget.siswa,
        sasRecord: firstTarget.sasRecord,
        queue: clsDetail.students
      });
    }
  };

  return (
    <div className="mb-6 bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/40 overflow-hidden">
      {/* HEADER BAR STATUS PENILAIAN */}
      <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 text-white">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 bg-amber-500 text-slate-950 rounded-2xl shadow-md shadow-amber-500/20 shrink-0">
            <BarChart3 size={20} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-black uppercase tracking-wider">
                Status Penilaian Kelas 7.1 – 7.11
              </h2>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-[10px] font-black">
                {stats.sudahSemua}/{stats.totalSemua} Tervalidasi ({stats.persenSudahSemua}%)
              </span>
              {stats.aiTerkoreksiSemua > 0 && (
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-[10px] font-black">
                  🤖 {stats.aiTerkoreksiSemua} Hasil AI
                </span>
              )}
              {stats.fotoSiapSemua > 0 && (
                <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-full text-[10px] font-black">
                  📸 {stats.fotoSiapSemua} Foto Siap ({stats.persenFotoSiapSemua}%)
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Tervalidasi: <strong className="text-emerald-400">{stats.persenSudahSemua}%</strong> ({stats.sudahSemua}) • Hasil AI: <strong className="text-amber-300">{stats.aiTerkoreksiSemua}</strong> • Foto Siap: <strong className="text-sky-300">{stats.fotoSiapSemua}</strong> • Belum: <strong className="text-rose-300">{stats.persenBelumSemua}%</strong>
            </p>
          </div>
        </div>

        {/* Mini Progress + Kontrol Refresh & Show/Hide */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="hidden sm:flex flex-col w-40">
            <div className="flex justify-between text-[9px] font-bold text-slate-300 mb-1">
              <span>Progres Total</span>
              <span className="text-amber-400">{stats.persenSudahSemua}%</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${Math.min(100, stats.persenSudahSemua)}%` }}
              />
              <div
                className="h-full bg-amber-400 transition-all duration-500"
                style={{ width: `${Math.min(100, stats.persenAiSemua)}%` }}
              />
              <div
                className="h-full bg-sky-400 transition-all duration-500"
                style={{ width: `${Math.min(100, stats.persenFotoSiapSemua)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={fetchProgressData}
            disabled={loading}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors"
            title="Segarkan Data Status Penilaian"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin text-amber-400' : ''} />
          </button>

          <button
            type="button"
            onClick={toggleVisibility}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition-all ${
              isVisible
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
            }`}
          >
            {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{isVisible ? 'Sembunyikan' : 'Tampilkan'}</span>
            {isVisible ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* KONTEN DETAIL STATUS PENILAIAN */}
      {isVisible && (
        <div className="p-4 sm:p-6 space-y-6 animate-in fade-in duration-200">
          {loading && siswaList.length === 0 ? (
            <div className="py-10 text-center text-xs font-bold text-slate-400 flex flex-col items-center gap-2">
              <RefreshCw size={22} className="animate-spin text-amber-500" />
              Memuat progres penilaian kelas 7.1 – 7.11...
            </div>
          ) : (
            <>
              {/* GRID 11 KARTU KELAS (7.1 s.d. 7.11) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    Klik kartu kelas untuk membuka daftar siswa, muat foto LJK, & preview nilai:
                  </p>
                  {selectedKelas && (
                    <button
                      type="button"
                      onClick={() => setSelectedKelas(null)}
                      className="text-[11px] font-bold text-amber-600 hover:underline"
                    >
                      Tutup Daftar Kelas {selectedKelas}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {KELAS_7_LIST.map((kelas) => {
                    const cls = stats.byClass[kelas];
                    const isSelected = selectedKelas === kelas;
                    const isDoneAll = cls.total > 0 && cls.sudah === cls.total;

                    return (
                      <button
                        key={kelas}
                        type="button"
                        onClick={() => {
                          setSelectedKelas(isSelected ? null : kelas);
                          setStatusFilter('semua');
                          setSearchStudent('');
                        }}
                        className={`p-3 rounded-2xl border-2 text-left transition-all relative overflow-hidden group ${
                          isSelected
                            ? 'border-amber-500 bg-amber-50/70 shadow-md shadow-amber-500/10 ring-2 ring-amber-500/20'
                            : isDoneAll
                              ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400'
                              : 'border-slate-200/80 bg-slate-50/60 hover:border-amber-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-black text-slate-900">
                            Kelas {kelas}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                            cls.persenSudah === 100
                              ? 'bg-emerald-500 text-white'
                              : cls.persenSudah > 0
                                ? 'bg-amber-100 text-amber-800'
                                : cls.fotoSiap > 0
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-slate-200 text-slate-600'
                          }`}>
                            {cls.persenSudah}%
                          </span>
                        </div>

                        {/* Bar Progres 4 Warna: Hijau (Tervalidasi) | Amber (Hasil AI) | Biru (Foto Siap) | Merah Muda (Belum) */}
                        <div className="w-full h-2 bg-rose-100 rounded-full overflow-hidden mb-2 flex">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-500"
                            style={{ width: `${Math.min(100, cls.persenSudah)}%` }}
                          />
                          <div
                            className="h-full bg-amber-400 transition-all duration-500"
                            style={{ width: `${Math.min(100, cls.persenAi)}%` }}
                          />
                          <div
                            className="h-full bg-sky-400 transition-all duration-500"
                            style={{ width: `${Math.min(100, cls.persenFotoSiap)}%` }}
                          />
                        </div>

                        {/* Angka Rinci */}
                        <div className="flex items-center justify-between text-[10px] font-bold">
                          <span className="text-emerald-700" title="Tervalidasi Guru">
                            ✓ {cls.sudah}
                          </span>
                          {cls.aiTerkoreksi > 0 && (
                            <span className="text-amber-600" title="Hasil AI (Menunggu Validasi)">
                              🤖 {cls.aiTerkoreksi}
                            </span>
                          )}
                          <span className="text-sky-600" title="Foto Siap (Belum Dinilai)">
                            📸 {cls.fotoSiap}
                          </span>
                          <span className="text-slate-400" title="Belum Ada Data">
                            ✕ {cls.belum}
                          </span>
                        </div>

                        <div className="mt-1.5 pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                          <span>Total: {cls.total}</span>
                          {cls.rataRata !== null ? (
                            <span className="font-black text-amber-700">Rata²: {cls.rataRata}</span>
                          ) : (
                            <span className="text-slate-400 italic">Belum nilai</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PANEL DETAIL DAFTAR SISWA & PREVIEW NILAI PER KELAS */}
              {activeClassDetail && (
                <div className="border-2 border-amber-200/80 bg-amber-50/20 rounded-3xl p-4 sm:p-5 space-y-4 animate-in slide-in-from-top-2 duration-200">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 flex flex-wrap items-center gap-2">
                          <Users size={18} className="text-amber-500" />
                          <span>Daftar Siswa Kelas {activeClassDetail.kelas}</span>
                          <span className="text-xs font-bold text-slate-500">
                            ({activeClassDetail.sudah} Valid • {activeClassDetail.aiTerkoreksi} Hasil AI • {activeClassDetail.fotoSiap} Foto Siap • {activeClassDetail.belum} Belum)
                          </span>
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Klik <strong>Periksa Batch AI (1 Kelas)</strong> untuk memeriksa semua siswa berfoto sekaligus, lalu klik <strong>Validasi Cepat</strong> untuk menyelesaikannya satu per satu.
                        </p>
                      </div>

                      {/* TOMBOL AKSI CEPAT BATCH AI & VALIDASI CEPAT 1 KELAS */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setBatchAiKelas(activeClassDetail.kelas)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs rounded-xl shadow-md shadow-amber-500/20 transition-all"
                        >
                          <Sparkles size={14} />
                          <span>Periksa Batch AI ({activeClassDetail.fotoSiap} Foto)</span>
                        </button>

                        {onSelectStudentForGrading && (
                          <button
                            type="button"
                            onClick={() => handleStartValidationQueueForClass(activeClassDetail)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all"
                          >
                            <CheckCheck size={14} />
                            <span>Mulai Validasi Cepat</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Filter Pills + Pencarian */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex flex-wrap p-1 bg-white border border-slate-200 rounded-xl gap-0.5">
                        {[
                          { id: 'semua', label: `Semua (${activeClassDetail.total})` },
                          { id: 'sudah', label: `✓ Valid (${activeClassDetail.sudah})` },
                          { id: 'ai_terkoreksi', label: `🤖 Hasil AI (${activeClassDetail.aiTerkoreksi})` },
                          { id: 'foto_tersimpan', label: `📸 Siap (${activeClassDetail.fotoSiap})` },
                          { id: 'belum', label: `✕ Belum (${activeClassDetail.belum})` }
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setStatusFilter(tab.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                              statusFilter === tab.id
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="relative">
                        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={searchStudent}
                          onChange={(e) => setSearchStudent(e.target.value)}
                          placeholder="Cari nama / absen..."
                          className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-amber-500 w-44 sm:w-48"
                        />
                      </div>
                    </div>
                  </div>

                  {/* TABEL DAFTAR SISWA */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto max-h-96 overflow-y-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                          <tr className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                            <th className="py-2.5 px-3 w-12 text-center">Abs</th>
                            <th className="py-2.5 px-3">Nama Siswa</th>
                            <th className="py-2.5 px-3 text-center">Status</th>
                            <th className="py-2.5 px-3 text-center">Benar PG</th>
                            <th className="py-2.5 px-3 text-center">Skor Esai</th>
                            <th className="py-2.5 px-3 text-center">Nilai Akhir</th>
                            <th className="py-2.5 px-3 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {activeClassDetail.filteredStudents.length === 0 ? (
                            <tr>
                              <td colSpan="7" className="py-8 text-center text-slate-400 font-bold">
                                Tidak ada siswa yang sesuai dengan filter.
                              </td>
                            </tr>
                          ) : (
                            activeClassDetail.filteredStudents.map(({ siswa, sasRecord, summary, gradingStatus, isGraded }) => (
                              <tr key={siswa.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-2.5 px-3 text-center font-black text-slate-500">
                                  {siswa['No Absen'] || '-'}
                                </td>
                                <td className="py-2.5 px-3 font-bold text-slate-800">
                                  {siswa.NAMA}
                                </td>
                                <td className="py-2.5 px-3 text-center">
                                  {gradingStatus === 'sudah' ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px]">
                                      <CheckCircle2 size={11} /> Valid
                                    </span>
                                  ) : gradingStatus === 'ai_terkoreksi' ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-black text-[10px]">
                                      <Bot size={11} /> Hasil AI
                                    </span>
                                  ) : gradingStatus === 'foto_tersimpan' ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-black text-[10px]">
                                      <ImageIcon size={11} /> Foto Siap
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-bold text-[10px]">
                                      <Clock size={11} /> Belum
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-center font-bold text-slate-600">
                                  {isGraded ? `${summary.benarPG}/50` : '-'}
                                </td>
                                <td className="py-2.5 px-3 text-center font-bold text-slate-600">
                                  {isGraded ? `${summary.totalSkorEssay}/${summary.totalBobotEssay}` : '-'}
                                </td>
                                <td className="py-2.5 px-3 text-center">
                                  {isGraded ? (
                                    <span className={`inline-block px-2.5 py-0.5 rounded-lg font-black text-xs ${
                                      summary.nilaiAkhir >= 75
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-rose-100 text-rose-800'
                                    }`}>
                                      {summary.nilaiAkhir}
                                    </span>
                                  ) : (
                                    <span className="text-slate-300 font-bold">-</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    {isGraded && (
                                      <button
                                        type="button"
                                        onClick={() => setPreviewTarget({ siswa, sasRecord })}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[11px] rounded-xl transition-colors"
                                      >
                                        <Eye size={13} /> Preview
                                      </button>
                                    )}

                                    {onSelectStudentForGrading && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onSelectStudentForGrading({
                                            siswa,
                                            sasRecord,
                                            queue: activeClassDetail.students
                                          })
                                        }
                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 font-bold text-[11px] rounded-xl transition-colors ${
                                          gradingStatus === 'ai_terkoreksi'
                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white font-black'
                                            : gradingStatus === 'foto_tersimpan'
                                              ? 'bg-sky-600 hover:bg-sky-700 text-white font-black'
                                              : isGraded
                                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                                : 'bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white'
                                        }`}
                                      >
                                        {gradingStatus === 'ai_terkoreksi' ? (
                                          <>
                                            <CheckCheck size={12} /> Validasi
                                          </>
                                        ) : gradingStatus === 'foto_tersimpan' ? (
                                          <>
                                            <Edit3 size={12} /> Nilai
                                          </>
                                        ) : isGraded ? (
                                          <>
                                            <Edit3 size={12} /> Edit
                                          </>
                                        ) : (
                                          <>
                                            <UserCheck size={12} /> Pilih
                                          </>
                                        )}
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* MODAL PREVIEW NILAI LENGKAP SISWA */}
      {previewTarget && (
        <ModalPreviewNilaiSas
          siswa={previewTarget.siswa}
          sasRecord={previewTarget.sasRecord}
          onClose={() => setPreviewTarget(null)}
          bypassPgScheduleLock={true}
        />
      )}

      {/* MODAL BATCH AI PERIKSA 1 KELAS */}
      {batchAiKelas && stats.byClass[batchAiKelas] && (
        <BatchAiGraderModal
          kelas={batchAiKelas}
          mapel={mapel}
          students={stats.byClass[batchAiKelas].students}
          onClose={() => setBatchAiKelas(null)}
          onStartValidationQueue={() => handleStartValidationQueueForClass(stats.byClass[batchAiKelas])}
        />
      )}
    </div>
  );
}
