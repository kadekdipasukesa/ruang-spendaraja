// src/components/SAS/ModalPreviewNilaiSas.jsx
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X, Award, CheckCircle2, Image as ImageIcon,
  ZoomIn, ExternalLink, FileText, Sparkles, Calendar, Lock, Clock
} from 'lucide-react';
import { computeSasRecordSummary } from '../../utils/sasGradingHelper';
import { usePgMapUnlockStatus } from '../../utils/sasReleaseLock';
import { KKM_SAS_INFORMATIKA } from '../../hooks/PengumumanSas/usePengumumanData';

export default function ModalPreviewNilaiSas({ siswa, sasRecord, onClose, bypassPgScheduleLock = false }) {
  const [zoomImg, setZoomImg] = useState(null);
  const { isUnlocked: isPgTimeUnlocked, unlockLabel, remainingText } = usePgMapUnlockStatus();
  const isPgMapVisible = bypassPgScheduleLock || isPgTimeUnlocked;

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (zoomImg) setZoomImg(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose, zoomImg]);

  if (!siswa || !sasRecord) return null;

  const summary = computeSasRecordSummary(sasRecord);
  const jawabanEssay = sasRecord.jawaban_essay || {};
  const skorEssay = sasRecord.skor_essay || {};
  const tglSubmit = sasRecord.updated_at || sasRecord.created_at;
  const formattedDate = tglSubmit
    ? new Date(tglSubmit).toLocaleString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    : '-';

  const isTuntas = summary.nilaiAkhir >= KKM_SAS_INFORMATIKA;

  return createPortal(
    <div
      className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 z-[99999] animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-base">
              {siswa.NAMA ? siswa.NAMA.charAt(0) : 'S'}
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base tracking-tight leading-tight">
                {siswa.NAMA}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300 mt-0.5">
                <span className="px-2 py-0.5 bg-slate-800 rounded-md font-bold text-amber-400">
                  Kelas {siswa.Kelas} • Absen {siswa['No Absen']}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Calendar size={11} /> {formattedDate}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Tutup Preview"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body Scrollable */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Kartu Skor Utama & KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={`p-4 rounded-2xl border text-center relative overflow-hidden ${
              isTuntas
                ? 'bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-400 text-white'
                : 'bg-gradient-to-br from-amber-500 to-orange-600 border-amber-400 text-white'
            }`}>
              <Award size={64} className="absolute -right-2 -bottom-2 opacity-15 pointer-events-none" />
              <span className="text-[10px] font-black uppercase tracking-wider opacity-90 block">
                Nilai Akhir ({summary.formulaMode.replace('_', ':')})
              </span>
              <span className="text-4xl font-black block my-1">{summary.nilaiAkhir}</span>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black bg-white/20 backdrop-blur-xs">
                {isTuntas ? `✅ Tuntas KKM ${KKM_SAS_INFORMATIKA}` : `⚠️ Di Bawah KKM ${KKM_SAS_INFORMATIKA}`}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-center text-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Pilihan Ganda ({summary.bobotPG}%)
              </span>
              <span className="text-2xl font-black text-slate-900 mt-1">
                {summary.benarPG} <span className="text-sm text-slate-400">/ {summary.totalSoalPG}</span>
              </span>
              <span className="text-[11px] font-bold text-emerald-600 mt-1">
                Kontribusi: +{summary.kontribusiPG} pt rapor
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-center text-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Esai 5 Butir ({summary.bobotEssay}%)
              </span>
              <span className="text-2xl font-black text-slate-900 mt-1">
                {summary.totalSkorEssay} <span className="text-sm text-slate-400">/ {summary.totalBobotEssay}</span>
              </span>
              <span className="text-[11px] font-bold text-amber-600 mt-1">
                Kontribusi: +{summary.kontribusiEssay} pt rapor
              </span>
            </div>
          </div>

          {/* Foto Arsip LJK (Depan & Belakang) */}
          {(summary.fotoDepan || summary.fotoBelakang) && (
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2.5">
                <ImageIcon size={15} className="text-amber-500" />
                Arsip Foto Lembar Jawaban Fisik
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {summary.fotoDepan && (
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
                    <div
                      onClick={() => setZoomImg(summary.fotoDepan)}
                      className="w-16 h-20 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shrink-0 cursor-zoom-in relative group"
                    >
                      <img src={summary.fotoDepan} alt="LJK Depan" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <ZoomIn size={16} className="text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-800">Halaman Depan (PG & Esai)</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          type="button"
                          onClick={() => setZoomImg(summary.fotoDepan)}
                          className="text-[11px] font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1"
                        >
                          <ZoomIn size={12} /> Perbesar
                        </button>
                        <a
                          href={summary.fotoDepan}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-700 flex items-center gap-1"
                        >
                          <ExternalLink size={12} /> Tab Baru
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {summary.fotoBelakang && (
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
                    <div
                      onClick={() => setZoomImg(summary.fotoBelakang)}
                      className="w-16 h-20 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shrink-0 cursor-zoom-in relative group"
                    >
                      <img src={summary.fotoBelakang} alt="LJK Belakang" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <ZoomIn size={16} className="text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-800">Halaman Belakang (Esai)</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          type="button"
                          onClick={() => setZoomImg(summary.fotoBelakang)}
                          className="text-[11px] font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1"
                        >
                          <ZoomIn size={12} /> Perbesar
                        </button>
                        <a
                          href={summary.fotoBelakang}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-700 flex items-center gap-1"
                        >
                          <ExternalLink size={12} /> Tab Baru
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Peta Jawaban Pilihan Ganda 1-50 (Terkunci otomatis s.d. 8 Desember 2026 00:00 WITA kecuali mode guru) */}
          {Object.keys(summary.detailPG).length > 0 && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  {isPgMapVisible ? (
                    <CheckCircle2 size={15} className="text-emerald-500" />
                  ) : (
                    <Lock size={15} className="text-amber-600" />
                  )}
                  Peta Jawaban Pilihan Ganda (50 Butir)
                </h4>
                {isPgMapVisible ? (
                  <div className="flex items-center gap-3 text-[10px] font-bold">
                    <span className="text-emerald-600">● {summary.benarPG} Benar</span>
                    <span className="text-rose-600">● {summary.salahPG} Salah</span>
                    {summary.kosongPG > 0 && (
                      <span className="text-slate-400">● {summary.kosongPG} Kosong</span>
                    )}
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                    <Lock size={11} /> Terkunci Sementara
                  </span>
                )}
              </div>

              {isPgMapVisible ? (
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                  {Array.from({ length: summary.totalSoalPG }, (_, i) => String(i + 1)).map((noStr) => {
                    const d = summary.detailPG[noStr] || { status: 'kosong', jawaban: '-', kunci: '-' };
                    const isRight = d.status === 'benar';
                    const isWrong = d.status === 'salah';
                    return (
                      <div
                        key={noStr}
                        className={`p-1.5 rounded-xl border text-center text-[10px] font-bold ${
                          isRight
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : isWrong
                              ? 'bg-rose-50 border-rose-200 text-rose-800'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                        title={`No. ${noStr} | Jawaban: ${d.jawaban || '-'} | Kunci: ${d.kunci}`}
                      >
                        <div className="text-[9px] opacity-60 leading-none mb-0.5">{noStr}</div>
                        <div className="font-black leading-none">
                          {d.jawaban || '-'}
                          {isWrong && <span className="text-[8px] text-emerald-600 ml-0.5">({d.kunci})</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-amber-200 bg-gradient-to-br from-amber-50/90 via-white to-slate-50 p-5 text-center space-y-2.5">
                  <div className="w-10 h-10 mx-auto rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center">
                    <Lock size={18} />
                  </div>
                  <div className="space-y-1 max-w-md mx-auto">
                    <p className="text-xs font-black text-slate-900">
                      Peta Jawaban Pilihan Ganda (50 Butir) Dikunci Sementara
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Peta jawaban 50 butir Pilihan Ganda berikut kunci jawabannya disembunyikan sementara dan akan terbuka otomatis pada:
                    </p>
                  </div>
                  <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 text-amber-300 text-[11px] font-bold">
                    <Clock size={12} />
                    <span>{unlockLabel}</span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 text-[10px] font-mono">
                      {remainingText}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Rincian Esai & Catatan Guru */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2.5">
              <FileText size={15} className="text-amber-500" />
              Detail Nilai & Catatan Guru Per Soal Esai
            </h4>
            <div className="space-y-2.5">
              {[1, 2, 3, 4, 5].map((no) => {
                const noStr = String(no);
                const maxPt = summary.bobotEssayObj[noStr] || 10;
                const valPt = skorEssay[noStr] ?? 0;
                const teks = jawabanEssay[noStr] || '';
                const komen = summary.catatanEssay[noStr] || '';
                return (
                  <div key={noStr} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">Soal Esai Nomor {no}</span>
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                        valPt >= maxPt * 0.7
                          ? 'bg-emerald-100 text-emerald-800'
                          : valPt > 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}>
                        {valPt} / {maxPt} pt
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-slate-100 font-medium whitespace-pre-line">
                      {teks ? teks : <span className="italic text-slate-400">(Siswa tidak menuliskan jawaban)</span>}
                    </p>
                    {komen && (
                      <p className="text-[11px] font-semibold text-amber-900 bg-amber-50/80 px-3 py-1.5 rounded-xl border border-amber-200/70 flex items-center gap-1.5">
                        <Sparkles size={12} className="text-amber-500 shrink-0" />
                        <span>{komen}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {summary.catatanGuru && Object.keys(summary.catatanEssay).length === 0 && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 whitespace-pre-line font-medium">
                {summary.catatanGuru}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-colors"
          >
            Tutup Preview
          </button>
        </div>
      </div>

      {/* Lightbox Zoom Gambar LJK */}
      {zoomImg && (
        <div
          className="fixed inset-0 bg-black/90 z-[100000] flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setZoomImg(null);
          }}
        >
          <button
            type="button"
            onClick={() => setZoomImg(null)}
            className="absolute top-5 right-5 p-2.5 bg-white/15 hover:bg-white/25 text-white rounded-full"
          >
            <X size={22} />
          </button>
          <img
            src={zoomImg}
            alt="Zoom LJK"
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>,
    document.body
  );
}
