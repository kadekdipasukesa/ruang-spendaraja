// src/components/PengumumanSas/KartuKelulusanSiswa.jsx
import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2, AlertTriangle, ArrowRight, FileCheck2, CloudRain, Sparkles
} from 'lucide-react';
import { StudentProfileAvatar } from './Top10SasShowcase';
import { KKM_SAS_INFORMATIKA } from '../../hooks/PengumumanSas/usePengumumanData';

function FireworksSparks() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-75">
      {[0, 1, 2].map((g) => (
        <div key={g} className="absolute" style={{ left: `${18 + g * 32}%`, top: `${28 + (g % 2) * 28}%` }}>
          {[...Array(8)].map((_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
              animate={{
                scale: [0, 1.2, 0],
                x: Math.cos((i * 45 * Math.PI) / 180) * 58,
                y: Math.sin((i * 45 * Math.PI) / 180) * 58,
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 1.6, repeat: Infinity, delay: g * 0.45, ease: 'easeOut' }}
              className="absolute w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function RainCloudBackdrop() {
  return (
    <div className="absolute inset-0 pointer-events-none flex justify-end items-start pr-8 pt-2 opacity-25 overflow-hidden">
      <div className="flex flex-col items-center text-white">
        <CloudRain size={44} />
        <div className="flex gap-2 mt-1">
          {[0, 1, 2].map((j) => (
            <motion.div
              key={j}
              animate={{ y: [0, 22], opacity: [0, 1, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: j * 0.25 }}
              className="w-0.5 h-3 bg-sky-200 rounded-full"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function KartuKelulusanSiswa({
  user,
  sasRecord,
  nilaiAkhir = 0,
  hasLjkPhoto = false,
  remidiSubmission = null,
  onGoToRemidi,
}) {
  const isSasLulus = nilaiAkhir >= KKM_SAS_INFORMATIKA;
  const remidiBest = remidiSubmission
    ? Number(remidiSubmission.skor_terbaik ?? remidiSubmission.nilai_akhir ?? 0)
    : null;
  const isRemidiTuntas = remidiBest !== null && remidiBest >= KKM_SAS_INFORMATIKA;
  const isLulus = isSasLulus || isRemidiTuntas;
  const masihWajibRemidi = !isSasLulus && !isRemidiTuntas;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="bg-white/95 backdrop-blur-md rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden"
    >
      {/* Banner Status Lulus / Tidak Lulus dengan Animasi Sesuai Status */}
      <div
        className={`px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-white relative overflow-hidden ${
          isLulus
            ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700'
            : 'bg-gradient-to-r from-rose-600 via-red-600 to-orange-600'
        }`}
      >
        {isLulus ? <FireworksSparks /> : <RainCloudBackdrop />}

        <div className="flex items-center gap-3 relative z-10">
          {isLulus ? (
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <CheckCircle2 size={24} className="text-amber-200" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} className="text-amber-200" />
            </div>
          )}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-90 flex items-center gap-1">
              {isLulus && <Sparkles size={11} className="text-amber-200" />}
              Status Kelulusan SAS (KKM {KKM_SAS_INFORMATIKA})
            </p>
            <h2 className="text-lg sm:text-2xl font-black tracking-tight">
              {isSasLulus
                ? 'SELAMAT! ANDA DINYATAKAN LULUS'
                : isRemidiTuntas
                  ? 'TUNTAS MELALUI REMIDI!'
                  : remidiSubmission
                    ? 'NILAI REMIDI MASIH < 70 — KERJAKAN LAGI'
                    : 'BELUM TUNTAS — WAJIB REMIDI'}
            </h2>
          </div>
        </div>

        {masihWajibRemidi && hasLjkPhoto && (
          <motion.button
            type="button"
            onClick={onGoToRemidi}
            animate={{
              scale: [1, 1.06, 1],
              boxShadow: [
                '0 0 0 0 rgba(251,191,36,0.85)',
                '0 0 28px 6px rgba(253,224,71,0.95)',
                '0 0 0 0 rgba(251,191,36,0.85)',
              ],
            }}
            transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-10 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 hover:from-yellow-200 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider border-2 border-white shadow-2xl flex items-center gap-2.5 cursor-pointer"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-600 opacity-90" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600" />
            </span>
            <span className="animate-pulse">
              {remidiSubmission ? 'Kerjakan Remidi Lagi' : 'Kerjakan Remidi'}
            </span>
            <ArrowRight size={16} className="shrink-0" />
          </motion.button>
        )}
      </div>

      {/* Ringkasan Identitas & Skor */}
      <div className="p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <StudentProfileAvatar
            foto={user.foto_profile}
            nama={user.NAMA}
            sizeClass="w-14 h-14 sm:w-16 sm:h-16 text-lg"
            ringClass={isLulus ? 'ring-emerald-400' : 'ring-rose-400'}
          />
          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900">{user.NAMA}</h3>
            <p className="text-xs font-bold text-slate-500">
              Kelas {user.Kelas} • No. Absen {user['No Absen'] || '-'}
            </p>
            {remidiSubmission && (
              <div
                className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-bold ${
                  isRemidiTuntas
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800 animate-pulse'
                }`}
              >
                <FileCheck2 size={12} className={isRemidiTuntas ? 'text-emerald-600' : 'text-rose-600'} />
                Skor Remidi Terbaik: <strong>{remidiBest}</strong>{' '}
                ({isRemidiTuntas ? 'Tuntas Remidi' : `Masih < ${KKM_SAS_INFORMATIKA}, wajib kerjakan lagi`})
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <span className="text-[10px] font-black uppercase text-slate-400 block">PG Benar</span>
            <span className="text-xl font-black font-mono text-slate-900 tabular-nums">
              {sasRecord.total_benar_pg ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 font-bold block">/ 50</span>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <span className="text-[10px] font-black uppercase text-slate-400 block">Esai</span>
            <span className="text-xl font-black font-mono text-slate-900 tabular-nums">
              {sasRecord.total_skor_essay ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 font-bold block">poin</span>
          </div>

          <div
            className={`px-5 py-3 rounded-2xl border text-center ${
              isLulus
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-rose-50 border-rose-300 text-rose-700'
            }`}
          >
            <span className="text-[10px] font-black uppercase block opacity-80">Nilai</span>
            <span className="text-2xl sm:text-3xl font-black font-mono tabular-nums">{nilaiAkhir}</span>
            <span className="text-[10px] font-bold block">KKM {KKM_SAS_INFORMATIKA}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
