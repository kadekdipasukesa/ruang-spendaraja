// src/components/Remidi/cbt/CbtReviewModal.jsx
import React, { useState } from 'react';
import { X, CheckCircle2, XCircle, BookOpen, Filter } from 'lucide-react';

export default function CbtReviewModal({
  isOpen = false,
  soalList = [],
  jawabanMap = {},
  onClose,
}) {
  const [onlyWrong, setOnlyWrong] = useState(true);

  if (!isOpen) return null;

  const filtered = soalList.filter((s) => {
    if (!onlyWrong) return true;
    const ans = jawabanMap[s.id];
    return !ans || String(ans).trim() !== String(s.kunci).trim();
  });

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl text-white flex flex-col max-h-[90vh] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-amber-400" />
            <div>
              <h3 className="text-sm sm:text-base font-black">Pembahasan &amp; Koreksi Jawaban</h3>
              <p className="text-[11px] text-slate-400">
                Menampilkan {filtered.length} dari {soalList.length} butir soal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyWrong(!onlyWrong)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                onlyWrong
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Filter size={12} /> {onlyWrong ? 'Hanya yang Salah/Kosong' : 'Semua Soal'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-emerald-400 font-bold text-sm">
              Sempurna! Tidak ada jawaban yang salah.
            </div>
          ) : (
            filtered.map((s) => {
              const ans = jawabanMap[s.id];
              const isBenar = ans && String(ans).trim() === String(s.kunci).trim();
              return (
                <div
                  key={s.id}
                  className={`p-4 rounded-2xl border space-y-2.5 ${
                    isBenar
                      ? 'bg-emerald-500/5 border-emerald-500/25'
                      : 'bg-rose-500/5 border-rose-500/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-amber-300">
                      Nomor {s.nomor} • {s.kategori}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${
                        isBenar ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {isBenar ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                      {isBenar ? 'Benar' : ans ? 'Salah' : 'Kosong'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-100 font-medium whitespace-pre-line">
                    {s.teks}
                  </p>

                  {s.gambar && (
                    <img
                      src={s.gambar}
                      alt={`Soal ${s.nomor}`}
                      className="max-h-48 rounded-xl bg-white p-1.5 border border-slate-700 object-contain"
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Jawaban Anda:</span>
                      <span className={isBenar ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                        {ans || '(Tidak Dijawab)'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/25">
                      <span className="text-[10px] text-emerald-400 block">Kunci Jawaban ({s.kunci_huruf}):</span>
                      <span className="text-emerald-200 font-bold">{s.kunci}</span>
                    </div>
                  </div>

                  {s.pembahasan && (
                    <div className="text-[11px] text-slate-300 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                      <strong className="text-amber-300">Pembahasan: </strong>
                      {s.pembahasan}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
