// src/components/Remidi/cbt/CbtHeader.jsx
import React from 'react';
import {
  Clock, ShieldAlert, RotateCcw, Send, Maximize2, Settings
} from 'lucide-react';
import { IconActionButton, IconRuleChip } from './IconBadgeTip';
import { formatRemainingSeconds } from './CbtDefaults';

export default function CbtHeader({
  sesi,
  user,
  remainingSeconds = 0,
  answeredCount = 0,
  totalSoal = 50,
  cheatCount = 0,
  maxPelanggaran = 3,
  attemptCount = 1,
  isAdmin = false,
  onRequestFullscreen,
  onOpenAdminPanel,
  onClickSubmit,
}) {
  const isCriticalTime = remainingSeconds > 0 && remainingSeconds <= 300;

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 px-3 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        {/* Kiri: Judul & Identitas Ringkas */}
        <div className="flex items-center gap-2.5 min-w-0">
          {user?.foto_profile ? (
            <img
              src={user.foto_profile}
              alt={user.NAMA}
              className="w-9 h-9 rounded-xl object-cover border border-amber-500/40 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-black text-sm flex items-center justify-center shrink-0">
              {user?.NAMA?.charAt(0) || 'S'}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-black text-white truncate max-w-[180px] sm:max-w-xs">
              {sesi?.judul || 'Remidi SAS Informatika'}
            </h1>
            <p className="text-[10px] text-slate-400 font-semibold truncate">
              {user?.NAMA} • {user?.Kelas} ({answeredCount}/{totalSoal} Terjawab)
            </p>
          </div>
        </div>

        {/* Kanan: Timer + Ikon Status Ringkas + Submit */}
        <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
          <div
            title="Sisa waktu pengerjaan ujian"
            className={`px-3 py-1.5 rounded-xl border font-mono font-black text-xs sm:text-sm flex items-center gap-1.5 ${
              isCriticalTime
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-pulse'
                : 'bg-slate-900 border-slate-700 text-amber-300'
            }`}
          >
            <Clock size={14} />
            <span>{formatRemainingSeconds(remainingSeconds)}</span>
          </div>

          <IconRuleChip
            icon={RotateCcw}
            value={`#${attemptCount}`}
            tooltip={`Percobaan pengerjaan ke-${attemptCount}`}
            accentClass="text-sky-300 bg-slate-900 border-slate-700 hidden sm:inline-flex"
          />

          <IconRuleChip
            icon={ShieldAlert}
            value={`${cheatCount}/${maxPelanggaran}`}
            tooltip={`Pelanggaran anti-cheat terdeteksi: ${cheatCount} dari maks ${maxPelanggaran}`}
            accentClass={
              cheatCount > 0
                ? 'text-rose-300 bg-rose-500/15 border-rose-500/40'
                : 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30'
            }
          />

          {onRequestFullscreen && (
            <IconActionButton
              icon={Maximize2}
              tooltip="Masuk Mode Layar Penuh"
              onClick={onRequestFullscreen}
              className="bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700 hidden md:inline-flex"
            />
          )}

          {isAdmin && onOpenAdminPanel && (
            <IconActionButton
              icon={Settings}
              tooltip="Buka Panel Admin Room"
              onClick={onOpenAdminPanel}
              className="bg-slate-900 hover:bg-slate-800 text-amber-300 border-slate-700"
            />
          )}

          <button
            type="button"
            onClick={onClickSubmit}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition cursor-pointer"
          >
            <Send size={13} />
            <span>Kirim</span>
          </button>
        </div>
      </div>
    </header>
  );
}
