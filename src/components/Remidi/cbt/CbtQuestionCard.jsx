// src/components/Remidi/cbt/CbtQuestionCard.jsx
import React, { useState } from 'react';
import {
  ChevronLeft, ChevronRight, Flag, ZoomIn, X, CheckCircle2
} from 'lucide-react';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function CbtQuestionCard({
  soal,
  index = 0,
  totalSoal = 50,
  selectedAnswer = '',
  isRagu = false,
  onSelectAnswer,
  onToggleRagu,
  onPrev,
  onNext,
}) {
  const [zoomedImg, setZoomedImg] = useState(null);

  if (!soal) return null;

  const opsiList = Array.isArray(soal.opsi) ? soal.opsi : [];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-[2rem] p-5 sm:p-7 shadow-2xl space-y-5 text-white">
      {/* Header Butir Soal */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-500 text-slate-950 font-black text-xs">
            Soal {index + 1} / {totalSoal}
          </span>
          {soal.kategori && (
            <span className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-bold text-[10px] uppercase tracking-wider">
              {soal.kategori}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleRagu}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
            isRagu
              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
              : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
          }`}
          title="Tandai soal ini untuk ditinjau ulang sebelum mengirim"
        >
          <Flag size={13} fill={isRagu ? 'currentColor' : 'none'} />
          <span>{isRagu ? 'Ditandai Ragu' : 'Tandai Ragu'}</span>
        </button>
      </div>

      {/* Teks Soal */}
      <div className="text-sm sm:text-base font-semibold leading-relaxed text-slate-100 whitespace-pre-line">
        {soal.teks}
      </div>

      {/* Gambar Ilustrasi Soal Jika Ada */}
      {soal.gambar && (
        <div
          onClick={() => setZoomedImg(soal.gambar)}
          className="relative group inline-block max-w-full rounded-2xl overflow-hidden border border-slate-700 bg-white p-2 cursor-zoom-in shadow-md"
        >
          <img
            src={soal.gambar}
            alt={`Ilustrasi Soal ${soal.nomor || index + 1}`}
            className="max-h-72 w-auto mx-auto object-contain rounded-xl"
          />
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/80 text-white text-[10px] font-bold flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
            <ZoomIn size={12} /> Perbesar
          </div>
        </div>
      )}

      {/* Tabel Data Jika Ada (contoh: Soal 16 Spesifikasi Toko) */}
      {soal.tabel && Array.isArray(soal.tabel.headers) && Array.isArray(soal.tabel.rows) && (
        <div className="overflow-x-auto rounded-2xl border border-slate-700 bg-slate-950">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-800/90 text-amber-300 font-black uppercase text-[10px] tracking-wider">
                {soal.tabel.headers.map((h, i) => (
                  <th key={i} className="px-3 py-2.5 border-b border-slate-700">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {soal.tabel.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-900/80">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className={`px-3 py-2 ${cIdx === 0 ? 'font-black text-white' : ''}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pilihan Jawaban (A - D) */}
      <div className="space-y-2.5 pt-1">
        {opsiList.map((opsiTeks, idx) => {
          const isSelected = selectedAnswer === opsiTeks;
          const letter = LETTERS[idx] || String(idx + 1);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectAnswer?.(soal.id, opsiTeks)}
              className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                isSelected
                  ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-950/70 hover:bg-slate-800/80 border-slate-800 hover:border-slate-600 text-slate-200'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center shrink-0 mt-0.5 transition ${
                  isSelected
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {letter}
              </span>
              <span className="flex-1 text-xs sm:text-sm font-medium leading-relaxed">
                {opsiTeks}
              </span>
              {isSelected && <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />}
            </button>
          );
        })}
      </div>

      {/* Navigasi Bawah Kartu */}
      <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={index <= 0}
          onClick={onPrev}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold text-slate-200 transition cursor-pointer"
        >
          <ChevronLeft size={15} /> Sebelumnya
        </button>

        <button
          type="button"
          disabled={index >= totalSoal - 1}
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-30 text-xs font-black text-slate-950 transition cursor-pointer"
        >
          <span>Selanjutnya</span> <ChevronRight size={15} />
        </button>
      </div>

      {/* Lightbox Zoom Gambar Soal */}
      {zoomedImg && (
        <div
          onClick={() => setZoomedImg(null)}
          className="fixed inset-0 z-[99999] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="relative max-w-4xl w-full bg-white rounded-3xl p-3" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomedImg(null)}
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-slate-900 border border-slate-700 text-white flex items-center justify-center hover:bg-slate-800 shadow-xl"
            >
              <X size={16} />
            </button>
            <img src={zoomedImg} alt="Zoom Soal" className="w-full max-h-[82vh] object-contain rounded-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
