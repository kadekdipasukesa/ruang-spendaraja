// src/components/Remidi/cbt/CbtWaitingRoom.jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Clock, ShieldAlert, RotateCcw, Award, Shuffle,
  LogOut, Sparkles
} from 'lucide-react';
import { IconRuleChip } from './IconBadgeTip';
import { formatDurationBadge } from './CbtDefaults';

export default function CbtWaitingRoom({
  sesi,
  roomConfig,
  pesertaList = [],
  countdown = null,
  isAdmin = false,
  onLeaveRoom,
  onForceOpenAdmin,
}) {
  const pinLabel = sesi?.pin_remidi || sesi?.pin_ujian || '—';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Countdown Overlay 3..2..1..MULAI */}
      <AnimatePresence>
        {countdown !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center text-center p-4"
          >
            <motion.div
              key={String(countdown)}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="text-7xl sm:text-9xl font-black bg-gradient-to-r from-amber-300 via-orange-400 to-yellow-300 bg-clip-text text-transparent drop-shadow-2xl"
            >
              {countdown}
            </motion.div>
            <p className="mt-4 text-xs sm:text-sm text-slate-300 font-bold uppercase tracking-widest">
              Bersiap! Mode Layar Penuh &amp; Pengawasan Aktif...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-black uppercase tracking-wider">
              <Sparkles size={11} /> Ruang Tunggu Sesi
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white mt-1">
              {sesi?.judul || 'Remidi SAS Informatika'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 font-mono font-black text-amber-400 text-sm">
              PIN: {pinLabel}
            </span>
            <button
              type="button"
              onClick={onLeaveRoom}
              title="Keluar dari Ruang Tunggu"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* Status Menunggu Pengawas */}
        <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-black text-white">
                Menunggu Pengawas Memulai Ujian...
              </p>
              <p className="text-[11px] text-slate-300">
                Jangan tutup halaman ini. Soal terbuka otomatis begitu room dimulai.
              </p>
            </div>
          </div>

          {isAdmin && onForceOpenAdmin && (
            <button
              type="button"
              onClick={onForceOpenAdmin}
              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shrink-0 cursor-pointer"
            >
              Panel Admin
            </button>
          )}
        </div>

        {/* Ringkasan Aturan Berbasis Ikon + Hover Tooltip */}
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Aturan Room (Sorot Ikon untuk Detail):
          </p>
          <div className="flex flex-wrap gap-2">
            <IconRuleChip
              icon={Clock}
              value={formatDurationBadge(sesi?.durasi_menit)}
              tooltip={`Durasi pengerjaan maksimal ${sesi?.durasi_menit || 60} menit (${formatDurationBadge(sesi?.durasi_menit)})`}
            />
            <IconRuleChip
              icon={Award}
              value={`KKM ${roomConfig?.kkm ?? 70}`}
              tooltip={`Batas nilai ketuntasan (KKM): ${roomConfig?.kkm ?? 70}`}
              accentClass="text-emerald-300 bg-emerald-500/10 border-emerald-500/30"
            />
            <IconRuleChip
              icon={RotateCcw}
              value={`Maks ${roomConfig?.max_pengulangan || 5}x`}
              tooltip={`Hingga percobaan ke-${roomConfig?.max_pengulangan || 5}, nilai maks ${roomConfig?.bobot_nilai || 100}; lewat batas dibatasi ${roomConfig?.skor_max_lewat ?? 70}`}
              accentClass="text-sky-300 bg-sky-500/10 border-sky-500/30"
            />
            <IconRuleChip
              icon={ShieldAlert}
              value={`${roomConfig?.max_pelanggaran || 3}x Cheat`}
              tooltip={`Batas toleransi pelanggaran anti-cheat: ${roomConfig?.max_pelanggaran || 3} kali sebelum terblokir`}
              accentClass="text-rose-300 bg-rose-500/10 border-rose-500/30"
            />
            <IconRuleChip
              icon={Shuffle}
              value={roomConfig?.acak_soal ? 'Acak' : 'Urut'}
              tooltip={roomConfig?.acak_soal ? 'Urutan soal & opsi diacak per siswa' : 'Urutan soal berurutan'}
              accentClass="text-purple-300 bg-purple-500/10 border-purple-500/30"
            />
          </div>
        </div>

        {/* Daftar Peserta Terhubung */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Users size={15} className="text-amber-400" />
              Peserta Terhubung ({pesertaList.length})
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
            {pesertaList.map((p) => {
              const s = p.master_siswa || {};
              return (
                <div
                  key={p.id}
                  className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center gap-2.5"
                >
                  {s.foto_profile ? (
                    <img
                      src={s.foto_profile}
                      alt={s.NAMA}
                      className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-amber-300 font-black text-xs flex items-center justify-center shrink-0">
                      {s.NAMA?.charAt(0) || 'S'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{s.NAMA || 'Siswa'}</p>
                    <p className="text-[10px] text-slate-400">Kelas {s.Kelas || '-'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
