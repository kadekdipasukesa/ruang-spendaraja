// src/components/SAS/FloatingValidationDock.jsx
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AI_PROVIDER_OPTIONS } from './AiProviderToggle';
import {
  Sparkles, CheckCircle2, ChevronLeft, ChevronRight, Loader2,
  Minimize2, Maximize2, Layers, CheckCheck, Award
} from 'lucide-react';

function DockIconButton({
  tooltip,
  onClick,
  disabled = false,
  className = '',
  children
}) {
  return (
    <div className="relative group flex items-center">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label={tooltip}
        title={tooltip}
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed ${className}`}
      >
        {children}
      </button>
      <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700/90 text-white text-[10px] font-bold whitespace-nowrap shadow-xl z-20">
        {tooltip}
      </span>
    </div>
  );
}

const PROVIDER_ICON_META = {
  free: { emoji: '🆓', tooltip: 'Free Tier (4 Akun Google • Rp 0)' },
  relayrouter: { emoji: '⚡', tooltip: 'RelayRouter (Cepat Berbayar)' },
  hybrid: { emoji: '🛡️', tooltip: 'Hybrid (Free dulu → RelayRouter)' }
};

export default function FloatingValidationDock({
  selectedSiswa,
  nilaiAkhir,
  isValidated,
  isSaving,
  hasFrontPhoto,
  hasBackPhoto,
  isAiLoadingPg,
  isAiLoadingBelakang,
  aiProvider,
  setAiProvider,
  classQueue = [],
  onScanHal1,
  onScanHal2,
  onOpenPreview,
  onValidateOnly,
  onValidateAndNext,
  onPrevStudent,
  onNextStudent
}) {
  const [minimized, setMinimized] = useState(false);

  if (!selectedSiswa) return null;

  const currentIdx = classQueue.findIndex((q) => q.siswa?.id === selectedSiswa.id);
  const hasQueue = currentIdx >= 0 && classQueue.length > 0;
  const hasPrev = hasQueue && currentIdx > 0;
  const hasNext = hasQueue && currentIdx < classQueue.length - 1;
  const shortName = selectedSiswa.NAMA?.split(' ').slice(0, 2).join(' ') || 'Siswa';

  if (minimized) {
    return createPortal(
      <div className="fixed bottom-3 right-3 z-[9000]">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          title="Buka Dock Validasi Cepat"
          className="px-3 py-2 bg-slate-950/90 hover:bg-slate-900 backdrop-blur-md text-white rounded-full shadow-xl border border-slate-700/80 flex items-center gap-1.5 text-[11px] font-black transition-all"
        >
          <Sparkles size={13} className="text-amber-400" />
          <span>#{selectedSiswa['No Absen'] || '-'}</span>
          <Maximize2 size={12} className="text-slate-400" />
        </button>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-[9000] max-w-[calc(100%-1rem)] pointer-events-none">
      <div className="pointer-events-auto bg-slate-950/90 backdrop-blur-md text-white rounded-full border border-slate-800/90 shadow-2xl px-2.5 py-1.5 flex items-center gap-1.5 sm:gap-2 overflow-visible">
        {/* Identitas ringkas + Skor live */}
        <div
          className="flex items-center gap-1.5 pl-1 pr-1.5 text-[11px] shrink-0"
          title={`${selectedSiswa.NAMA} (${selectedSiswa.Kelas} • Absen ${selectedSiswa['No Absen'] || '-'})`}
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isValidated ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400'
            }`}
          />
          <span className="font-black text-amber-400">#{selectedSiswa['No Absen'] || '-'}</span>
          <span className="hidden md:inline font-bold text-slate-100 truncate max-w-[110px]">
            {shortName}
          </span>
          <span className="px-1.5 py-0.5 bg-slate-800/90 text-amber-300 rounded-full font-black text-[10px]">
            {nilaiAkhir}
          </span>
          {hasQueue && (
            <span className="hidden sm:inline text-[10px] text-slate-400 font-bold">
              {currentIdx + 1}/{classQueue.length}
            </span>
          )}
        </div>

        <div className="w-px h-5 bg-slate-800 shrink-0" />

        {/* Mini Switcher Provider AI (ikon + hover tooltip) */}
        <div className="hidden sm:flex items-center bg-slate-900/90 border border-slate-800 rounded-full p-0.5 gap-0.5 shrink-0">
          {AI_PROVIDER_OPTIONS.map((opt) => {
            const meta = PROVIDER_ICON_META[opt.id] || { emoji: '🤖', tooltip: opt.label };
            const isActive = aiProvider === opt.id;
            return (
              <div key={opt.id} className="relative group flex items-center">
                <button
                  type="button"
                  onClick={() => setAiProvider(opt.id)}
                  aria-label={meta.tooltip}
                  title={meta.tooltip}
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] transition-all ${
                    isActive
                      ? 'bg-slate-700 ring-1 ring-amber-400/70 scale-105'
                      : 'opacity-50 hover:opacity-100 hover:bg-slate-800'
                  }`}
                >
                  {meta.emoji}
                </button>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white text-[10px] font-bold whitespace-nowrap shadow-xl z-20">
                  {meta.tooltip}
                </span>
              </div>
            );
          })}
        </div>

        {/* Tombol AI Scan Halaman 1 & 2 (Ikon + Tooltip) */}
        <DockIconButton
          tooltip={isAiLoadingPg ? 'Sedang memindai Hal. 1...' : 'Scan Hal. 1: PG + Esai (AI)'}
          disabled={!hasFrontPhoto || isAiLoadingPg}
          onClick={onScanHal1}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm"
        >
          {isAiLoadingPg ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
        </DockIconButton>

        {hasBackPhoto && (
          <DockIconButton
            tooltip={isAiLoadingBelakang ? 'Sedang memindai Hal. 2...' : 'Scan Hal. 2: Esai Belakang (AI)'}
            disabled={isAiLoadingBelakang}
            onClick={onScanHal2}
            className="bg-indigo-500 hover:bg-indigo-400 text-white shadow-sm"
          >
            {isAiLoadingBelakang ? <Loader2 size={14} className="animate-spin" /> : <Layers size={14} />}
          </DockIconButton>
        )}

        <div className="w-px h-5 bg-slate-800 shrink-0" />

        {/* Navigasi Prev, Tinjau, Validasi, Validasi & Next, Next */}
        {hasQueue && (
          <DockIconButton
            tooltip="Siswa Sebelumnya"
            disabled={!hasPrev || isSaving}
            onClick={onPrevStudent}
            className="bg-slate-800/90 hover:bg-slate-700 text-slate-200"
          >
            <ChevronLeft size={15} />
          </DockIconButton>
        )}

        {onOpenPreview && (
          <DockIconButton
            tooltip="Tinjau Ringkasan & Nilai Akhir"
            disabled={isSaving}
            onClick={onOpenPreview}
            className="bg-slate-800/90 hover:bg-slate-700 text-amber-300"
          >
            <Award size={14} />
          </DockIconButton>
        )}

        <DockIconButton
          tooltip={isSaving ? 'Menyimpan...' : 'Simpan Perubahan & Validasi'}
          disabled={isSaving}
          onClick={onValidateOnly}
          className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
        >
          {isSaving ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
        </DockIconButton>

        {hasQueue && (
          <>
            <DockIconButton
              tooltip="Simpan Validasi & Lanjut Siswa Berikutnya"
              disabled={!hasNext || isSaving}
              onClick={onValidateAndNext}
              className="bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 shadow-md"
            >
              <CheckCheck size={15} />
            </DockIconButton>

            <DockIconButton
              tooltip="Siswa Berikutnya (Tanpa Simpan)"
              disabled={!hasNext || isSaving}
              onClick={onNextStudent}
              className="bg-slate-800/90 hover:bg-slate-700 text-slate-200"
            >
              <ChevronRight size={15} />
            </DockIconButton>
          </>
        )}

        <DockIconButton
          tooltip="Perkecil Dock"
          onClick={() => setMinimized(true)}
          className="bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white"
        >
          <Minimize2 size={13} />
        </DockIconButton>
      </div>
    </div>,
    document.body
  );
}
