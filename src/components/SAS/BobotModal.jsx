// src/components/SAS/BobotModal.jsx
import React from 'react';
import { Settings, X } from 'lucide-react';

export default function BobotModal({
  formulaMode,
  setFormulaMode,
  bobotEssay,
  setBobotEssay,
  hasilPG,
  onClose
}) {
  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 text-slate-800 space-y-5 shadow-2xl my-8">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Settings size={18} className="text-amber-500" />
              Pengaturan Skema Bobot & Nilai Akhir
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Tentukan persentase PG vs Esai agar adil bagi siswa yang kesulitan waktu di esai.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* KARTU PRESET SKEMA BOBOT */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
            Pilih Rasio Bobot (PG : Esai):
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setFormulaMode('80_20')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all relative ${
                formulaMode === '80_20'
                  ? 'border-amber-500 bg-amber-50/80 shadow-md shadow-amber-500/10'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-black text-xs text-slate-900 flex items-center gap-1.5">
                  ⭐️ 80% PG : 20% Esai
                </span>
                <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-black text-[9px] rounded-full uppercase">
                  Seimbang
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                Siswa benar 50 PG tetap tuntas KKM 75 (dapat 80) walau esai kosong.
              </p>
              <div className="mt-2 text-[10px] font-mono font-bold text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-md inline-block">
                Rumus: (PG/50 × 80) + (Esai/Total × 20)
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormulaMode('85_15')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                formulaMode === '85_15'
                  ? 'border-emerald-500 bg-emerald-50/80 shadow-md shadow-emerald-500/10'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-black text-xs text-slate-900 flex items-center gap-1.5">
                  🛡️ 85% PG : 15% Esai
                </span>
                <span className="px-2 py-0.5 bg-emerald-600 text-white font-bold text-[9px] rounded-full uppercase">
                  Aktif Default
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                Sangat cocok jika mayoritas satu kelas kehabisan waktu atau kurang tuntas di bagian esai.
              </p>
              <div className="mt-2 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-md inline-block">
                Rumus: (Benar × 1.7) + (Esai × 0.3)
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormulaMode('75_25')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                formulaMode === '75_25'
                  ? 'border-indigo-500 bg-indigo-50/80 shadow-md shadow-indigo-500/10'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-black text-xs text-slate-900">
                  ⚖️ 75% PG : 25% Esai
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                Komposisi sedang. Siswa 50 PG benar tanpa esai mendapat tepat 75 (garis batas KKM).
              </p>
              <div className="mt-2 text-[10px] font-mono font-bold text-indigo-700 bg-indigo-100/60 px-2 py-0.5 rounded-md inline-block">
                Rumus: (Benar × 1.5) + (Esai/Total × 25)
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormulaMode('mentah_70')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                formulaMode === 'mentah_70'
                  ? 'border-rose-500 bg-rose-50/80 shadow-md shadow-rose-500/10'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-black text-xs text-slate-900">
                  📋 Mentah 70 Poin (Kisi PDF)
                </span>
                <span className="px-2 py-0.5 bg-rose-100 text-rose-700 font-bold text-[9px] rounded-full uppercase">
                  Ketat
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                Pembagian mentah: (PG + Esai) ÷ Total × 100.
              </p>
              <div className="mt-2 text-[10px] font-mono font-bold text-rose-700 bg-rose-100/60 px-2 py-0.5 rounded-md inline-block">
                Rumus: (PG + Esai) ÷ Total × 100
              </div>
            </button>
          </div>
        </div>

        {/* SIMULASI NILAI AKTIF */}
        <div className="p-3.5 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-amber-400 block">
              Simulasi Nilai Siswa Saat Ini:
            </span>
            <p className="text-xs text-slate-300 mt-0.5">
              PG: <strong>{hasilPG.benar}/50</strong> (+{hasilPG.kontribusiPG} pt) • Esai: <strong>{hasilPG.totalSkorEssay}/{hasilPG.totalBobotEssay || 50}</strong> (+{hasilPG.kontribusiEssay} pt)
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-amber-400">{hasilPG.nilai}</span>
            <span className="text-[10px] text-slate-400 block font-bold">/ 100</span>
          </div>
        </div>

        {/* RINCIAN BOBOT MAKSIMAL PER NOMOR ESAI */}
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">
              Standarisasi Poin Per Butir Esai (Total: {hasilPG.totalBobotEssay || 50}):
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBobotEssay({ "1": 10, "2": 10, "3": 10, "4": 10, "5": 10 })}
                className="text-[10px] text-amber-600 hover:text-amber-700 font-black underline"
              >
                ⭐️ Standar 10 Pt/Soal
              </button>
              <span className="text-slate-300 text-xs">•</span>
              <button
                type="button"
                onClick={() => setBobotEssay({ "1": 4, "2": 6, "3": 4, "4": 4, "5": 2 })}
                className="text-[10px] text-slate-500 hover:text-slate-700 font-bold underline"
              >
                Kisi-Kisi Asli (20 Pt)
              </button>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((no) => (
              <div key={no} className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">No. {no}</span>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={bobotEssay[no.toString()] || 0}
                  onChange={(e) => setBobotEssay({ ...bobotEssay, [no.toString()]: Number(e.target.value) })}
                  className="w-full py-1 text-center font-black text-xs border border-slate-300 rounded-lg bg-white"
                />
                <span className="text-[9px] text-slate-400 block mt-0.5">poin</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 text-white font-black text-xs uppercase tracking-wider rounded-xl hover:bg-amber-500 hover:text-slate-950 transition-colors shadow-md"
          >
            Terapkan & Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
