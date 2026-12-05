// src/components/Remidi/cbt/CbtNavGrid.jsx
import React from 'react';
import { LayoutGrid, Send } from 'lucide-react';

export default function CbtNavGrid({
  soalList = [],
  currentIndex = 0,
  jawabanMap = {},
  raguMap = {},
  onJumpTo,
  onClickSubmit,
}) {
  const answeredCount = soalList.filter((s) => Boolean(jawabanMap[s.id])).length;
  const raguCount = soalList.filter((s) => Boolean(raguMap[s.id])).length;
  const emptyCount = Math.max(0, soalList.length - answeredCount);

  return (
    <aside className="bg-slate-900/90 border border-slate-800 rounded-[2rem] p-5 shadow-2xl space-y-4 text-white lg:sticky lg:top-20">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-200">
          <LayoutGrid size={15} className="text-amber-400" />
          Navigasi Soal
        </span>
        <span className="text-[11px] font-mono font-bold text-slate-400">
          {answeredCount}/{soalList.length}
        </span>
      </div>

      {/* Ringkasan Mini */}
      <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-bold">
        <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
          <span className="block text-sm font-black">{answeredCount}</span>
          Terjawab
        </div>
        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
          <span className="block text-sm font-black">{raguCount}</span>
          Ragu
        </div>
        <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300">
          <span className="block text-sm font-black">{emptyCount}</span>
          Kosong
        </div>
      </div>

      {/* Grid Nomor */}
      <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-72 overflow-y-auto pr-1">
        {soalList.map((s, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = Boolean(jawabanMap[s.id]);
          const isRagu = Boolean(raguMap[s.id]);

          let btnClass = 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600';
          if (isRagu) {
            btnClass = 'bg-amber-500/25 border-amber-400 text-amber-200';
          } else if (isAnswered) {
            btnClass = 'bg-emerald-500/25 border-emerald-500 text-emerald-200';
          }

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onJumpTo?.(idx)}
              className={`h-9 rounded-xl border font-mono font-black text-xs transition cursor-pointer ${btnClass} ${
                isCurrent ? 'ring-2 ring-white scale-105' : ''
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onClickSubmit}
        className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
      >
        <Send size={14} /> Kumpulkan Jawaban
      </button>
    </aside>
  );
}
