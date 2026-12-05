// src/components/Remidi/cbt/CbtAntiCheatModals.jsx
import React from 'react';
import {
  Maximize2, ShieldAlert, AlertTriangle, Send, X, CheckCircle2, Flag
} from 'lucide-react';

const VIOLATION_TEXT = {
  tab_hidden: 'Terdeteksi berpindah ke tab browser lain.',
  window_blur: 'Terdeteksi membuka jendela/aplikasi lain di luar ujian.',
  fullscreen_exit: 'Terdeteksi keluar dari mode layar penuh (Fullscreen).',
  split_screen: 'Terdeteksi mengecilkan layar atau menggunakan mode Split Screen.',
  umum: 'Terdeteksi aktivitas mencurigakan di luar halaman ujian.',
};

export function CbtFullscreenPromptModal({ isOpen, onEnterFullscreen }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99990] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-7 text-center text-white shadow-2xl space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
          <Maximize2 size={28} />
        </div>
        <h3 className="text-lg font-black">Mode Layar Penuh Wajib Aktif</h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Untuk menjaga kejujuran ujian, klik tombol di bawah untuk mengaktifkan layar penuh sebelum melanjutkan pengerjaan.
        </p>
        <button
          type="button"
          onClick={onEnterFullscreen}
          className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
        >
          <Maximize2 size={15} /> Aktifkan Layar Penuh
        </button>
      </div>
    </div>
  );
}

export function CbtPauseViolationDialog({
  isOpen,
  violationReason = 'umum',
  cheatCount = 0,
  maxPelanggaran = 3,
  onResumeFullscreen,
}) {
  if (!isOpen) return null;
  const remaining = Math.max(0, maxPelanggaran - cheatCount);

  return (
    <div className="fixed inset-0 z-[99995] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-rose-500/40 rounded-3xl p-6 sm:p-7 text-center text-white shadow-2xl space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center animate-bounce">
          <ShieldAlert size={32} />
        </div>

        <span className="inline-block px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[10px] font-black uppercase tracking-widest">
          Peringatan Keamanan ({cheatCount} / {maxPelanggaran})
        </span>

        <h3 className="text-xl font-black text-white">Pengerjaan Dijeda Otomatis!</h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          {VIOLATION_TEXT[violationReason] || VIOLATION_TEXT.umum}
        </p>

        <div className="p-3 rounded-2xl bg-rose-950/50 border border-rose-500/20 text-[11px] text-rose-200">
          Sisa kesempatan: <strong className="text-white">{remaining} kali lagi</strong> sebelum akun Anda diblokir otomatis.
        </div>

        <button
          type="button"
          onClick={onResumeFullscreen}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
        >
          <Maximize2 size={15} /> Kembali ke Layar Penuh &amp; Lanjutkan
        </button>
      </div>
    </div>
  );
}

export function CbtConfirmSubmitModal({
  isOpen,
  answeredCount = 0,
  raguCount = 0,
  totalSoal = 50,
  isSubmitting = false,
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;
  const emptyCount = Math.max(0, totalSoal - answeredCount);

  return (
    <div className="fixed inset-0 z-[99990] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 text-white shadow-2xl space-y-4 relative">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <Send size={20} />
          </div>
          <div>
            <h3 className="text-base font-black">Konfirmasi Pengiriman Jawaban</h3>
            <p className="text-[11px] text-slate-400">Pastikan seluruh soal sudah diperiksa.</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <CheckCircle2 size={15} className="mx-auto text-emerald-400 mb-1" />
            <span className="font-black text-base block">{answeredCount}</span>
            <span className="text-[10px] text-slate-400">Terjawab</span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <Flag size={15} className="mx-auto text-amber-400 mb-1" />
            <span className="font-black text-base block">{raguCount}</span>
            <span className="text-[10px] text-slate-400">Ragu</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700">
            <AlertTriangle size={15} className="mx-auto text-slate-400 mb-1" />
            <span className="font-black text-base block">{emptyCount}</span>
            <span className="text-[10px] text-slate-400">Kosong</span>
          </div>
        </div>

        {emptyCount > 0 && (
          <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 p-3 rounded-2xl">
            Masih ada {emptyCount} soal yang belum terjawab. Yakin tetap ingin mengirim sekarang?
          </p>
        )}

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
          >
            Periksa Lagi
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isSubmitting ? 'Mengirim...' : 'Ya, Kirim Sekarang'}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Modal Peringatan In-App Pengganti window.alert() Bawaan Browser
 */
export function CbtWarningModal({
  isOpen = false,
  title = 'Peringatan',
  message = '',
  primaryLabel = 'Mengerti',
  onPrimaryAction,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-slate-900 border border-amber-500/35 rounded-3xl p-6 text-center text-white shadow-2xl space-y-4 relative">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={15} />
          </button>
        )}
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
          <AlertTriangle size={24} />
        </div>
        <h3 className="text-base font-black text-white">{title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{message}</p>
        <div className="flex gap-2 pt-1">
          {onPrimaryAction && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
            >
              Tutup
            </button>
          )}
          <button
            type="button"
            onClick={onPrimaryAction || onClose}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Modal Konfirmasi In-App Pengganti window.confirm() Bawaan Browser
 */
export function CbtConfirmActionModal({
  isOpen = false,
  title = 'Konfirmasi Aksi',
  message = '',
  confirmLabel = 'Ya, Lanjutkan',
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-slate-900 border border-rose-500/35 rounded-3xl p-6 text-center text-white shadow-2xl space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center">
          <AlertTriangle size={24} />
        </div>
        <h3 className="text-base font-black text-white">{title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{message}</p>
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
