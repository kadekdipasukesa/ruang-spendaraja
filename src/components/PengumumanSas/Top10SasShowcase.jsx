// src/components/PengumumanSas/Top10SasShowcase.jsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, Crown, Medal, Volume2, VolumeX, Sparkles, Eye, Minus
} from 'lucide-react';
import { triggerTop5PetasanCelebration } from '../../utils/petasanCelebration';
import { soundEffects } from '../../utils/gameAudio';

export function StudentProfileAvatar({ foto, nama, sizeClass = 'w-12 h-12 text-sm', ringClass = 'ring-slate-200' }) {
  if (foto) {
    return (
      <img
        src={foto}
        alt={nama || 'Siswa'}
        className={`${sizeClass} rounded-full object-cover ring-3 ${ringClass} shrink-0 bg-slate-100 shadow-lg`}
      />
    );
  }
  const initials = (nama || 'S')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br from-amber-100 to-orange-100 ring-3 ${ringClass} text-amber-800 font-black flex items-center justify-center shrink-0 tracking-tight shadow-lg`}
    >
      {initials || 'S'}
    </div>
  );
}

const DRAWER_PODIUM_TIERS = {
  1: {
    avatarSize: 'w-12 h-12 text-sm',
    ring: 'ring-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.5)]',
    scorePill: 'bg-amber-300 text-slate-950 border-yellow-100',
    blockHeight: 'h-16',
    blockSurface: 'bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-600 border-t-2 border-yellow-100 z-20',
    numColor: 'text-amber-950/90',
    trophyColor: 'text-amber-950',
    crownBg: 'bg-amber-400 text-slate-950 border-white',
  },
  2: {
    avatarSize: 'w-10 h-10 text-xs',
    ring: 'ring-slate-200',
    scorePill: 'bg-slate-100 text-slate-900 border-white',
    blockHeight: 'h-12',
    blockSurface: 'bg-gradient-to-b from-slate-200 via-slate-300 to-slate-500 border-t-2 border-white z-10',
    numColor: 'text-slate-800/90',
    trophyColor: 'text-slate-800',
    crownBg: 'bg-slate-200 text-slate-900 border-white',
  },
  3: {
    avatarSize: 'w-9 h-9 text-[11px]',
    ring: 'ring-orange-300',
    scorePill: 'bg-orange-300 text-slate-950 border-orange-100',
    blockHeight: 'h-9',
    blockSurface: 'bg-gradient-to-b from-orange-300 via-amber-600 to-amber-800 border-t-2 border-orange-100 z-10',
    numColor: 'text-amber-950/85',
    trophyColor: 'text-amber-950',
    crownBg: 'bg-orange-400 text-slate-950 border-white',
  },
};

export default function Top10SasShowcase({
  top10Sas = [],
  onSelectStudent,
  canPreviewDetail = false,
}) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const soundEnabledRef = useRef(true);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen]);

  const fireCelebration = useCallback((withSound = true) => {
    setIsCelebrating(true);
    triggerTop5PetasanCelebration();
    if (withSound && soundEnabledRef.current) {
      soundEffects.playSuccess();
      setTimeout(() => {
        if (soundEnabledRef.current) soundEffects.playCelebrationFirework();
      }, 280);
    }
    setTimeout(() => setIsCelebrating(false), 1400);
  }, []);

  const juara1 = top10Sas[0] || null;
  const j1Siswa = juara1?.master_siswa || {};
  const top3 = top10Sas.slice(0, 3);

  const handleToggleDrawer = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) fireCelebration(true);
  };

  return createPortal(
    <>
      {/* WIDGET FLOATING TRIGGER SEUKURAN FOTO PROFIL (POJOK KANAN BAWAH, GAYA LIVE CHAT) */}
      {!isOpen && (
        <div className="fixed bottom-5 right-5 z-[8900] flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={handleToggleDrawer}
            title={
              juara1
                ? `Top 10 SAS • Juara 1: ${j1Siswa.NAMA} (${juara1.nilai_akhir})`
                : 'Buka Leaderboard Top 10 SAS'
            }
            className="relative group cursor-pointer transition-transform hover:scale-105 active:scale-95"
          >
            {/* Ring Emas + Avatar Juara 1 */}
            <div className="rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-yellow-300 to-orange-400 shadow-2xl shadow-amber-500/40">
              <StudentProfileAvatar
                foto={j1Siswa.foto_profile}
                nama={j1Siswa.NAMA || 'Top 10'}
                sizeClass="w-14 h-14 text-base"
                ringClass="ring-2 ring-slate-950"
              />
            </div>

            {/* Ikon Piala di Pojok Kanan Atas */}
            <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-400 text-slate-950 border-2 border-white flex items-center justify-center shadow-md">
              <Trophy size={12} />
            </span>

            {/* Label Ringkas TOP 10 di Bawah Foto */}
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-950 border border-amber-400/80 text-amber-300 font-black text-[9px] uppercase tracking-wider whitespace-nowrap shadow-lg">
              TOP 10
            </span>
          </button>
        </div>
      )}

      {/* PANEL LIVE-CHAT VERTIKAL SEBELAH KANAN (TANPA BLUR KONTEN UTAMA DI DESKTOP) */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop lembut HANYA di layar mobile sempit (< md), tidak mem-blur/mengganggu konten di desktop */}
            <div
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-950/45 z-[8940] md:hidden"
            />

            <motion.aside
              initial={{ x: '100%', opacity: 0.7 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0.7 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className="fixed top-3 bottom-3 right-3 z-[8950] w-[calc(100%-1.5rem)] max-w-sm bg-white rounded-3xl border border-slate-200/90 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header Drawer + Kontrol Suara, Petasan & Minimize */}
              <div className="bg-gradient-to-b from-[#061229] via-[#0b1f47] to-[#112c63] text-white px-4 pt-4 pb-3 border-b-2 border-amber-400 shrink-0 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                      <Trophy size={16} />
                    </span>
                    <div>
                      <h3 className="text-xs sm:text-sm font-black leading-tight">Top 10 SAS Kelas VII</h3>
                      <p className="text-[10px] text-amber-200">
                        {canPreviewDetail ? 'Klik siswa untuk detail jawaban' : 'Peraih skor tertinggi'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSoundEnabled((v) => !v)}
                      title={soundEnabled ? 'Bisukan Suara' : 'Aktifkan Suara'}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-300 cursor-pointer"
                    >
                      {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => fireCelebration(true)}
                      title="Rayakan & Petasan"
                      className="p-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer"
                    >
                      <Sparkles size={14} className={isCelebrating ? 'animate-spin' : ''} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      title="Sembunyikan Panel Top 10"
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    >
                      <Minus size={15} />
                    </button>
                  </div>
                </div>

                {/* Mini Tangga Podium Juara 2 - 1 - 3 */}
                {top3.length > 0 && (
                  <div className="grid grid-cols-3 items-end gap-1 pt-1">
                    {[2, 1, 3].map((rankNum) => {
                      const row = top3[rankNum - 1];
                      const s = row?.master_siswa || {};
                      const tier = DRAWER_PODIUM_TIERS[rankNum];
                      return (
                        <button
                          key={rankNum}
                          type="button"
                          onClick={() => row && onSelectStudent?.(row)}
                          className="flex flex-col items-center text-center group cursor-pointer"
                        >
                          {row && (
                            <div className="flex flex-col items-center pb-1.5 group-hover:-translate-y-0.5 transition-transform">
                              <div className="relative mb-1">
                                <StudentProfileAvatar
                                  foto={s.foto_profile}
                                  nama={s.NAMA}
                                  sizeClass={tier.avatarSize}
                                  ringClass={tier.ring}
                                />
                                <span
                                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${tier.crownBg} border flex items-center justify-center shadow`}
                                >
                                  {rankNum === 1 ? <Crown size={9} /> : <Trophy size={9} />}
                                </span>
                              </div>
                              <span className="text-[10px] font-black text-white line-clamp-1 max-w-[82px]">
                                {s.NAMA?.split(' ')[0] || 'Siswa'}
                              </span>
                              <span className={`mt-0.5 px-1.5 py-0.2 rounded-full border font-mono font-black text-[9px] ${tier.scorePill}`}>
                                {row.nilai_akhir}
                              </span>
                            </div>
                          )}
                          <div className={`w-full ${tier.blockHeight} ${tier.blockSurface} rounded-t-xl flex items-center justify-center gap-1`}>
                            <Trophy size={rankNum === 1 ? 14 : 11} className={tier.trophyColor} />
                            <span className={`font-mono font-black text-base ${tier.numColor}`}>{rankNum}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Daftar Vertikal Lengkap 1 - 10 */}
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5 bg-slate-50">
                {top10Sas.length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-8">Belum ada data Top 10.</p>
                ) : (
                  top10Sas.map((row, idx) => {
                    const s = row.master_siswa || {};
                    const rank = idx + 1;
                    return (
                      <button
                        key={row.id || rank}
                        type="button"
                        onClick={() => onSelectStudent?.(row)}
                        className={`w-full text-left rounded-2xl p-2.5 border flex items-center justify-between gap-2 transition cursor-pointer group ${
                          rank === 1
                            ? 'bg-amber-50 border-amber-300 shadow-2xs hover:border-amber-400'
                            : 'bg-white border-slate-200 hover:border-amber-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-lg font-mono font-black text-[10px] flex items-center justify-center shrink-0 ${
                              rank === 1
                                ? 'bg-amber-400 text-slate-950'
                                : rank === 2
                                  ? 'bg-slate-300 text-slate-900'
                                  : rank === 3
                                    ? 'bg-orange-400 text-slate-950'
                                    : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {rank <= 3 ? <Trophy size={11} /> : `#${rank}`}
                          </span>

                          <StudentProfileAvatar
                            foto={s.foto_profile}
                            nama={s.NAMA}
                            sizeClass="w-8 h-8 text-[10px]"
                            ringClass={rank === 1 ? 'ring-amber-300' : 'ring-slate-200'}
                          />

                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900 truncate group-hover:text-amber-700">
                              {s.NAMA || 'Siswa'}
                            </p>
                            <p className="text-[10px] text-slate-500 font-medium">
                              {s.Kelas || '-'} • PG {row.total_benar_pg ?? 0}/50
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {canPreviewDetail && (
                            <Eye size={12} className="text-slate-400 group-hover:text-amber-600" />
                          )}
                          <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-mono font-black text-xs tabular-nums flex items-center gap-1">
                            <Medal size={10} className="text-amber-400" />
                            {row.nilai_akhir}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
}
