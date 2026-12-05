// src/components/Remidi/cbt/CbtResultModal.jsx
import React from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, RotateCcw, BookOpen, ArrowLeft, Edit3, ShieldAlert, Clock, CheckCircle2
} from 'lucide-react';

export default function CbtResultModal({
  isOpen = false,
  hasil = {},
  kkm = 70,
  attemptCount = 1,
  maxPengulangan = 5,
  skorMaxLewat = 70,
  isTimeUp = false,
  isBlocked = false,
  allowRevision = true,
  allowReview = true,
  onPerbaikiJawaban,
  onOpenReview,
  onBack,
  backLabel = 'Kembali ke Pengumuman SAS',
}) {
  if (!isOpen) return null;

  const effectiveAttempt = hasil?.attemptCount || attemptCount || 1;
  const nilaiAkhir = hasil?.skor ?? 0;
  const isLulus = nilaiAkhir >= kkm;
  const canRetry = !isBlocked && !isTimeUp && allowRevision && Boolean(onPerbaikiJawaban);

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 text-center text-white shadow-2xl relative space-y-4"
      >
        <div
          className={`w-18 h-18 mx-auto rounded-3xl flex items-center justify-center shadow-xl ${
            isBlocked
              ? 'bg-gradient-to-tr from-rose-600 to-red-500'
              : isLulus
                ? 'bg-gradient-to-tr from-emerald-500 to-teal-500 text-slate-950'
                : 'bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950'
          }`}
        >
          {isBlocked ? <ShieldAlert size={36} /> : <Trophy size={36} />}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border ${
              isBlocked
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                : isLulus
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
            }`}
          >
            {isBlocked
              ? 'Diblokir (Pelanggaran)'
              : isLulus
                ? `Lulus / Tuntas (KKM ${kkm})`
                : `Belum Mencapai KKM (${kkm})`}
          </span>

          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-800 border border-slate-700 text-sky-300 inline-flex items-center gap-1">
            <RotateCcw size={11} /> Percobaan Ke-{effectiveAttempt}
          </span>
        </div>

        <div>
          <h2 className="text-2xl font-black">
            {isBlocked
              ? 'Akses Sesi Ditutup!'
              : isTimeUp
                ? 'Waktu Pengerjaan Habis'
                : 'Evaluasi Selesai'}
          </h2>
          {hasil?.isCapped && (
            <p className="mt-1.5 text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 p-2 rounded-xl">
              Percobaan &gt; {maxPengulangan}x: nilai murni {hasil.rawScore} dibatasi maksimal {skorMaxLewat}.
            </p>
          )}
          {isTimeUp && (
            <p className="mt-1.5 text-[11px] text-rose-300 inline-flex items-center gap-1">
              <Clock size={12} /> Jawaban dikirim otomatis oleh timer server.
            </p>
          )}
        </div>

        {/* Skor Utama */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-black block">
            Nilai Akhir Diperoleh
          </span>
          <div
            className={`text-5xl font-black my-1 ${
              isLulus ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {nilaiAkhir}
          </div>
          <div className="flex justify-center gap-4 text-xs text-slate-300 pt-2 border-t border-slate-800 mt-2">
            <span className="text-emerald-400 font-bold">
              <CheckCircle2 size={12} className="inline mr-1" />
              {hasil.benar ?? 0} Benar
            </span>
            <span className="text-rose-400 font-bold">{hasil.salah ?? 0} Salah</span>
            <span className="text-slate-400 font-bold">{hasil.kosong ?? 0} Kosong</span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="space-y-2.5 pt-1">
          {canRetry && (
            <button
              type="button"
              onClick={onPerbaikiJawaban}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <Edit3 size={15} />
              <span>Perbaiki Jawaban (Percobaan Ke-{effectiveAttempt + 1})</span>
            </button>
          )}

          {allowReview && onOpenReview && (
            <button
              type="button"
              onClick={onOpenReview}
              className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen size={15} /> Lihat Pembahasan &amp; Koreksi
            </button>
          )}

          <button
            type="button"
            onClick={onBack}
            className="w-full py-3 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft size={14} /> {backLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
