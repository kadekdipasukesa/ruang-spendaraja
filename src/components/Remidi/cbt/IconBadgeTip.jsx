// src/components/Remidi/cbt/IconBadgeTip.jsx
import React from 'react';

/**
 * Tombol / Badge Ikon Ramping dengan Tooltip saat kursor diarahkan (hover).
 * Menjaga antarmuka pengaturan tetap bersih tanpa label panjang permanen.
 */
export function IconActionButton({
  icon: Icon,
  tooltip,
  onClick,
  disabled = false,
  badgeText = null,
  className = 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700',
  type = 'button',
}) {
  return (
    <div className="relative group inline-flex items-center">
      <button
        type={type}
        disabled={disabled}
        onClick={onClick}
        aria-label={tooltip}
        title={tooltip}
        className={`relative inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer active:scale-95 ${className}`}
      >
        {Icon && <Icon size={15} />}
        {badgeText !== null && badgeText !== undefined && (
          <span className="font-mono font-black text-[11px]">{badgeText}</span>
        )}
      </button>
      {tooltip && (
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-[10px] font-bold whitespace-nowrap shadow-2xl z-40">
          {tooltip}
        </span>
      )}
    </div>
  );
}

/**
 * Tile Info Ikon + Nilai Ringkas untuk Ringkasan Aturan (keterangan penuh muncul saat disorot)
 */
export function IconRuleChip({
  icon: Icon,
  value,
  tooltip,
  accentClass = 'text-amber-300 bg-slate-900/90 border-slate-700/80',
}) {
  return (
    <div
      title={tooltip}
      className={`relative group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-black cursor-help transition-all ${accentClass}`}
    >
      {Icon && <Icon size={13} className="shrink-0" />}
      <span>{value}</span>
      {tooltip && (
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-[10px] font-bold whitespace-nowrap shadow-2xl z-40">
          {tooltip}
        </span>
      )}
    </div>
  );
}
