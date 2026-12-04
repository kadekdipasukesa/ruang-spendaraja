// src/components/SAS/BatchAiGraderModal.jsx
import React, { useState, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../lib/supabaseClient';
import { analyzeLJKWithGemini } from '../../lib/geminiService';
import { computeRawSasScores } from '../../utils/sasGradingHelper';
import { DEFAULT_BOBOT_ESSAY } from '../../hooks/SAS/useInputNilai';
import AiProviderToggle, { AI_PROVIDER_OPTIONS } from './AiProviderToggle';
import {
  X, Sparkles, Play, PauseCircle, CheckCircle2, AlertTriangle,
  Loader2, ArrowRight, Clock, ShieldAlert
} from 'lucide-react';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function BatchAiGraderModal({
  kelas,
  mapel = 'Informatika',
  students = [], // array dari StatusPenilaianKelas stats.byClass[kelas].students
  initialProvider = 'free',
  onClose,
  onStartValidationQueue = null
}) {
  const [provider, setProvider] = useState(initialProvider);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [stopReason, setStopReason] = useState(null); // 'manual' | 'quota' | null

  const cancelRef = useRef(false);

  // Target antrean: hanya siswa berstatus 'foto_tersimpan' (sudah punya foto, belum dinilai AI/guru)
  const queueTargets = useMemo(() => {
    return students.filter((st) => st.gradingStatus === 'foto_tersimpan');
  }, [students]);

  const alreadyGradedCount = useMemo(() => {
    return students.filter((st) => st.gradingStatus === 'sudah' || st.gradingStatus === 'ai_terkoreksi').length;
  }, [students]);

  const [progress, setProgress] = useState({
    currentIdx: 0,
    total: 0,
    currentName: '',
    currentStep: '',
    successCount: 0,
    failCount: 0
  });
  const [logs, setLogs] = useState([]);

  const appendLog = (entry) => {
    setLogs((prev) => [entry, ...prev].slice(0, 60));
  };

  // Helper simpan 1 siswa ke Supabase segera setelah scan selesai (validasi_nilai = false)
  const saveStudentAiResultToDb = async ({ siswa, sasRecord, mergedPG, mergedEssay, mergedSkorEssay, mergedCatatanEssay, formattedCatatan }) => {
    const bobotEssayObj = DEFAULT_BOBOT_ESSAY;
    const formulaMode = '85_15';
    const calc = computeRawSasScores(mergedPG, mergedSkorEssay, bobotEssayObj, formulaMode);

    const prevKal = sasRecord?.parameter_kalibrasi || {};
    const depanUrl = sasRecord?.file_id_drive || prevKal.foto_depan_url || null;
    const belakangUrl = prevKal.foto_belakang_url || null;

    const nextKalibrasi = {
      ...prevKal,
      foto_depan_url: depanUrl,
      foto_belakang_url: belakangUrl,
      formulaMode,
      bobot_pg: calc.bobotPG,
      bobot_essay: calc.bobotEssayVal,
      bobot_essay_per_soal: bobotEssayObj,
      nilai_akhir: calc.nilaiAkhir,
      catatan_guru: formattedCatatan,
      catatan_essay: mergedCatatanEssay,
      validasi_nilai: false,
      status_penilaian: 'ai_terkoreksi'
    };

    const payloadLengkap = {
      siswa_id: siswa.id,
      mata_pelajaran: mapel,
      jawaban_pilihan_ganda: mergedPG,
      jawaban_essay: mergedEssay,
      skor_essay: mergedSkorEssay,
      total_benar_pg: calc.benar,
      total_skor_essay: calc.totalSkorEssay,
      bobot_pg: calc.bobotPG,
      bobot_essay: calc.bobotEssayVal,
      bobot_essay_per_soal: bobotEssayObj,
      formula_mode: formulaMode,
      nilai_akhir: calc.nilaiAkhir,
      catatan_guru: formattedCatatan,
      catatan_essay: mergedCatatanEssay,
      parameter_kalibrasi: nextKalibrasi,
      file_id_drive: depanUrl,
      validasi_nilai: false,
      status_penilaian: 'ai_terkoreksi'
    };

    let { error } = await supabase
      .from('sas_2026')
      .upsert(payloadLengkap, { onConflict: 'siswa_id, mata_pelajaran' });

    if (error && error.message && (error.message.includes('schema cache') || error.message.includes('column'))) {
      const { error: err2 } = await supabase
        .from('sas_2026')
        .upsert({
          siswa_id: siswa.id,
          mata_pelajaran: mapel,
          jawaban_pilihan_ganda: mergedPG,
          jawaban_essay: mergedEssay,
          skor_essay: mergedSkorEssay,
          total_benar_pg: calc.benar,
          total_skor_essay: calc.totalSkorEssay,
          bobot_pg: calc.bobotPG,
          bobot_essay: calc.bobotEssayVal,
          bobot_essay_per_soal: bobotEssayObj,
          formula_mode: formulaMode,
          nilai_akhir: calc.nilaiAkhir,
          catatan_guru: formattedCatatan,
          catatan_essay: mergedCatatanEssay,
          parameter_kalibrasi: nextKalibrasi,
          file_id_drive: depanUrl
        }, { onConflict: 'siswa_id, mata_pelajaran' });

      if (err2 && err2.message && (err2.message.includes('schema cache') || err2.message.includes('column'))) {
        const { error: err3 } = await supabase
          .from('sas_2026')
          .upsert({
            siswa_id: siswa.id,
            mata_pelajaran: mapel,
            jawaban_pilihan_ganda: mergedPG,
            jawaban_essay: mergedEssay,
            skor_essay: mergedSkorEssay,
            total_benar_pg: calc.benar,
            total_skor_essay: calc.totalSkorEssay,
            parameter_kalibrasi: nextKalibrasi,
            file_id_drive: depanUrl
          }, { onConflict: 'siswa_id, mata_pelajaran' });
        error = err3;
      } else {
        error = err2;
      }
    }

    if (error) throw new Error(error.message);
    return calc;
  };

  const handleStartBatch = async () => {
    if (queueTargets.length === 0) return;
    cancelRef.current = false;
    setIsRunning(true);
    setIsFinished(false);
    setStopReason(null);
    setLogs([]);

    const snapshotQueue = [...queueTargets];
    setProgress({
      currentIdx: 0,
      total: snapshotQueue.length,
      currentName: '',
      currentStep: 'Menyiapkan antrean...',
      successCount: 0,
      failCount: 0
    });

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < snapshotQueue.length; i++) {
      if (cancelRef.current) {
        setStopReason('manual');
        break;
      }

      const item = snapshotQueue[i];
      const { siswa, sasRecord } = item;
      const kal = sasRecord?.parameter_kalibrasi || {};
      const depanUrl = sasRecord?.file_id_drive || kal.foto_depan_url || null;
      const belakangUrl = kal.foto_belakang_url || null;

      setProgress((prev) => ({
        ...prev,
        currentIdx: i + 1,
        currentName: `#${siswa['No Absen'] || '-'} ${siswa.NAMA}`,
        currentStep: depanUrl ? 'Memindai Halaman 1 (PG + Esai Depan)...' : 'Memindai Halaman 2 (Esai Belakang)...'
      }));

      try {
        let mergedPG = { ...(sasRecord?.jawaban_pilihan_ganda || {}) };
        let mergedEssay = { "1": "", "2": "", "3": "", "4": "", "5": "", ...(sasRecord?.jawaban_essay || {}) };
        let mergedSkorEssay = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0, ...(sasRecord?.skor_essay || {}) };
        let mergedCatatanEssay = { "1": "", "2": "", "3": "", "4": "", "5": "", ...(sasRecord?.catatan_essay || kal.catatan_essay || {}) };
        let usedMetaInfo = '';

        // 1. Scan Halaman 1 (PG + Esai Depan) jika ada foto depan (dengan 1x retry otomatis jika bukan 429)
        if (depanUrl) {
          let resDepan;
          try {
            resDepan = await analyzeLJKWithGemini(depanUrl, 'lengkap', null, provider);
          } catch (firstErr) {
            const msg = String(firstErr?.message || '');
            if (msg.includes('429') || msg.includes('Kuota') || msg.includes('habis')) {
              throw firstErr; // Circuit breaker langsung tanpa buang retry
            }
            await sleep(2000);
            resDepan = await analyzeLJKWithGemini(depanUrl, 'lengkap', null, provider);
          }

          if (resDepan.jawaban_pilihan_ganda) {
            mergedPG = { ...mergedPG, ...resDepan.jawaban_pilihan_ganda };
          }
          if (resDepan.jawaban_essay) {
            Object.keys(resDepan.jawaban_essay).forEach((no) => {
              if (resDepan.jawaban_essay[no]?.trim()) {
                mergedEssay[no] = resDepan.jawaban_essay[no].trim();
              }
            });
          }
          if (resDepan.rekomendasi_skor_essay) {
            Object.keys(resDepan.rekomendasi_skor_essay).forEach((no) => {
              mergedSkorEssay[no] = Number(resDepan.rekomendasi_skor_essay[no]) || 0;
            });
          }
          if (resDepan.catatan_essay) {
            Object.keys(resDepan.catatan_essay).forEach((no) => {
              if (resDepan.catatan_essay[no]) mergedCatatanEssay[no] = resDepan.catatan_essay[no];
            });
          }
          if (resDepan._meta) {
            usedMetaInfo = `${resDepan._meta.usedKeyLabel || resDepan._meta.usedProvider} • ${resDepan._meta.usedModel}`;
          }
        }

        if (cancelRef.current) {
          setStopReason('manual');
          break;
        }

        // 2. Scan Halaman 2 (Lembar Belakang) jika tersedia
        if (belakangUrl) {
          setProgress((prev) => ({
            ...prev,
            currentStep: 'Memindai Halaman 2 (Lanjutan Esai Belakang)...'
          }));

          await sleep(1000);
          const resBelakang = await analyzeLJKWithGemini(belakangUrl, 'esai_belakang', null, provider);

          if (resBelakang.jawaban_essay) {
            Object.keys(resBelakang.jawaban_essay).forEach((no) => {
              const blkText = (resBelakang.jawaban_essay[no] || '').trim();
              if (blkText) {
                mergedEssay[no] = mergedEssay[no]?.trim()
                  ? `${mergedEssay[no].trim()}\n\n[Lanjutan di Lembar Belakang]:\n${blkText}`
                  : blkText;
              }
            });
          }
          if (resBelakang.rekomendasi_skor_essay) {
            Object.keys(resBelakang.rekomendasi_skor_essay).forEach((no) => {
              const rec = Number(resBelakang.rekomendasi_skor_essay[no]) || 0;
              if (rec > 0) {
                mergedSkorEssay[no] = Math.max(Number(mergedSkorEssay[no] || 0), rec);
              }
            });
          }
          if (resBelakang.catatan_essay) {
            Object.keys(resBelakang.catatan_essay).forEach((no) => {
              if (resBelakang.catatan_essay[no]) mergedCatatanEssay[no] = resBelakang.catatan_essay[no];
            });
          }
        }

        // Susun catatan_guru gabungan
        const catLines = [];
        for (let q = 1; q <= 5; q++) {
          const ns = String(q);
          if (mergedCatatanEssay[ns]) {
            catLines.push(`[Soal ${q}] ${mergedCatatanEssay[ns]} (Skor: ${mergedSkorEssay[ns] || 0}/10)`);
          }
        }

        // 3. Simpan langsung hasil AI ke Supabase (Incremental Auto-Save per siswa!)
        const calc = await saveStudentAiResultToDb({
          siswa,
          sasRecord,
          mergedPG,
          mergedEssay,
          mergedSkorEssay,
          mergedCatatanEssay,
          formattedCatatan: catLines.join('\n')
        });

        successCount++;
        setProgress((prev) => ({ ...prev, successCount }));
        appendLog({
          ok: true,
          nama: `#${siswa['No Absen'] || '-'} ${siswa.NAMA}`,
          detail: `PG ${calc.benar}/50 • Esai ${calc.totalSkorEssay}/50 → Nilai ${calc.nilaiAkhir}${usedMetaInfo ? ` (${usedMetaInfo})` : ''}`
        });

        window.dispatchEvent(new CustomEvent('sas-nilai-updated'));
      } catch (err) {
        const errMsg = String(err?.message || err || 'Gagal memindai');
        failCount++;
        setProgress((prev) => ({ ...prev, failCount }));
        appendLog({
          ok: false,
          nama: `#${siswa['No Absen'] || '-'} ${siswa.NAMA}`,
          detail: errMsg
        });

        // Circuit breaker jika kuota 429 habis total pada provider terpilih
        if (errMsg.includes('429') || errMsg.includes('Kuota') || errMsg.includes('habis')) {
          setStopReason('quota');
          break;
        }
      }

      // Rate-limit pacing antar siswa agar RPM API tetap sehat
      if (i < snapshotQueue.length - 1 && !cancelRef.current) {
        await sleep(1500);
      }
    }

    setIsRunning(false);
    setIsFinished(true);
    window.dispatchEvent(new CustomEvent('sas-nilai-updated'));
  };

  const activeProviderMeta = AI_PROVIDER_OPTIONS.find((o) => o.id === provider);
  const sisaBelum = Math.max(0, progress.total - (progress.successCount + progress.failCount));
  const percentDone = progress.total > 0 ? Math.round(((progress.successCount + progress.failCount) / progress.total) * 100) : 0;

  return createPortal(
    <div
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 z-[99999]"
      onClick={() => !isRunning && onClose()}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-2xl">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black uppercase tracking-wider">
                Periksa Batch AI — Kelas {kelas}
              </h3>
              <p className="text-[11px] text-slate-300">
                Otomatis memindai siswa berfoto yang belum dinilai lalu masuk antrean validasi guru.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isRunning}
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Ringkasan Antrean Kelas */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-2xl">
              <span className="text-[10px] font-black uppercase text-sky-700 block">Siap Dipindai</span>
              <span className="text-2xl font-black text-sky-900">{queueTargets.length}</span>
              <span className="text-[10px] text-sky-600 block font-bold">siswa berfoto</span>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl">
              <span className="text-[10px] font-black uppercase text-emerald-700 block">Sudah Bernilai</span>
              <span className="text-2xl font-black text-emerald-900">{alreadyGradedCount}</span>
              <span className="text-[10px] text-emerald-600 block font-bold">aman (tak tertimpa)</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl">
              <span className="text-[10px] font-black uppercase text-slate-500 block">Belum Ada Foto</span>
              <span className="text-2xl font-black text-slate-700">
                {Math.max(0, students.length - queueTargets.length - alreadyGradedCount)}
              </span>
              <span className="text-[10px] text-slate-400 block font-bold">dilewati</span>
            </div>
          </div>

          {/* Pilihan Provider Engine: Free 4-Akun vs RelayRouter vs Hybrid */}
          {!isRunning && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                Pilih Sumber AI (Gratis vs Berbayar RelayRouter):
              </span>
              <AiProviderToggle provider={provider} setProvider={setProvider} />
              {activeProviderMeta && (
                <p className="text-[11px] text-slate-600 font-medium">
                  {activeProviderMeta.desc}
                </p>
              )}
            </div>
          )}

          {/* Panel Progress Live Saat Running / Selesai */}
          {(isRunning || isFinished) && (
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-black text-amber-400">
                  {isRunning ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} className="text-emerald-400" />}
                  <span>
                    {isRunning
                      ? `Memproses ${progress.currentIdx} / ${progress.total}: ${progress.currentName}`
                      : stopReason === 'quota'
                        ? 'Batch Dijeda (Kuota API Habis — Hasil Sebelumnya Aman Tersimpan)'
                        : stopReason === 'manual'
                          ? 'Batch Dihentikan Manual (Hasil Sementara Sudah Tersimpan)'
                          : 'Pemindaian Batch Selesai!'}
                  </span>
                </div>
                <span className="font-black text-amber-300">{percentDone}%</span>
              </div>

              {isRunning && (
                <p className="text-[11px] text-slate-300 font-mono">
                  {progress.currentStep}
                </p>
              )}

              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-300"
                  style={{ width: `${percentDone}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] font-bold pt-1">
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 size={13} /> Sudah: {progress.successCount}
                </span>
                <span className="text-sky-300 flex items-center gap-1">
                  <Clock size={13} /> Tersisa: {sisaBelum}
                </span>
                <span className="text-rose-400 flex items-center gap-1">
                  <AlertTriangle size={13} /> Gagal: {progress.failCount}
                </span>
              </div>
            </div>
          )}

          {/* Banner Kuota Habis */}
          {stopReason === 'quota' && (
            <div className="p-3.5 bg-amber-50 border-2 border-amber-300 rounded-2xl text-xs text-amber-950 flex items-start gap-2.5">
              <ShieldAlert size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black">Kuota Free Tier Habis di Tengah Batch!</p>
                <p className="text-[11px] mt-0.5">
                  Semua <strong>{progress.successCount} siswa</strong> yang sudah selesai otomatis tersimpan di database. Anda dapat mengganti sumber AI ke <strong>⚡ RelayRouter</strong> lalu klik mulai ulang untuk sisa siswa yang belum terproses, atau langsung melakukan validasi manual.
                </p>
              </div>
            </div>
          )}

          {/* Log Hasil Real-Time */}
          {logs.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Log Pemindaian Real-Time:
              </span>
              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {logs.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border text-xs flex items-start justify-between gap-2 ${
                      item.ok
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50/70 border-rose-200 text-rose-950'
                    }`}
                  >
                    <span className="font-black shrink-0">{item.nama}</span>
                    <span className="text-[11px] text-right font-medium">{item.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Tombol Kontrol */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          {isRunning ? (
            <button
              type="button"
              onClick={() => { cancelRef.current = true; }}
              className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2"
            >
              <PauseCircle size={16} /> Hentikan Batch (Simpan Hasil Sementara)
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                Tutup
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {isFinished && onStartValidationQueue && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartValidationQueue();
                    }}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-md"
                  >
                    <CheckCircle2 size={15} /> Mulai Validasi Cepat <ArrowRight size={14} />
                  </button>
                )}

                <button
                  type="button"
                  disabled={queueTargets.length === 0}
                  onClick={handleStartBatch}
                  className="px-5 py-2.5 bg-slate-950 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center gap-2 shadow-lg transition-colors"
                >
                  <Play size={15} />
                  {queueTargets.length === 0
                    ? 'Tidak Ada Foto Tersisa'
                    : isFinished
                      ? `Lanjutkan Sisa (${queueTargets.length} Siswa)`
                      : `Mulai Periksa Batch (${queueTargets.length} Siswa)`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
