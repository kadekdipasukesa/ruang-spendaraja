// src/components/Remidi/cbt/CbtPinGate.jsx
import React from 'react';
import {
  KeyRound, ArrowLeft, ShieldCheck, Settings, Play,
  Sparkles, Lock, AlertTriangle, CheckCircle2, Clock
} from 'lucide-react';
import { IconActionButton } from './IconBadgeTip';
import { formatDurationBadge } from './CbtDefaults';

export default function CbtPinGate({
  title = 'Ujian / Remidi CBT',
  subtitle = 'Masukkan Token PIN dari pengawas atau pilih room aktif yang tersedia.',
  user,
  isAdmin = false,
  pinInput,
  setPinInput,
  pinLoading = false,
  activeRooms = [],
  eligibilityInfo = null, // { loading, eligible, nilaiSas, kkm, reason }
  previousSubmission = null, // dari remidi_pengumpulan kalau sudah pernah mengumpulkan
  onJoinRoom,
  onSelectQuickRoom,
  onOpenAdminPanel,
  onBack,
}) {
  const blockedByEligibility = Boolean(
    eligibilityInfo && !eligibilityInfo.loading && eligibilityInfo.eligible === false && !isAdmin
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg relative z-10 space-y-4">
        {/* Bar Navigasi Atas Minimalis */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft size={14} /> Kembali
          </button>

          {isAdmin && onOpenAdminPanel && (
            <IconActionButton
              icon={Settings}
              badgeText="Panel Admin"
              tooltip="Buka Pengaturan Room, Anti-Cheat & Monitoring Peserta"
              onClick={onOpenAdminPanel}
              className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30"
            />
          )}
        </div>

        {/* Kartu Utama PIN Gate */}
        <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <KeyRound size={28} />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {title}
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">{subtitle}</p>
          </div>

          {/* Identitas Siswa Aktif */}
          {user && (
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
              {user.foto_profile ? (
                <img
                  src={user.foto_profile}
                  alt={user.NAMA}
                  className="w-11 h-11 rounded-xl object-cover border border-amber-500/40 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center font-black text-base shrink-0">
                  {user.NAMA?.charAt(0) || 'S'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-white truncate">{user.NAMA}</p>
                <p className="text-[11px] text-slate-400 font-semibold">
                  Kelas {user.Kelas} • Absen {user['No Absen'] || '-'}
                </p>
              </div>
              {previousSubmission && (
                <span
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-black shrink-0 ${
                    (previousSubmission.skor_terbaik ?? previousSubmission.nilai_akhir ?? 0) >= (eligibilityInfo?.kkm || 70)
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-300 animate-pulse'
                  }`}
                >
                  Skor Remidi: {previousSubmission.skor_terbaik ?? previousSubmission.nilai_akhir}
                </span>
              )}
            </div>
          )}

          {/* Status Kelayakan SAS 2026 */}
          {eligibilityInfo && !eligibilityInfo.loading && (
            <div
              className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                eligibilityInfo.eligible
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                  : eligibilityInfo.statusType === 'belum_ikut'
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              }`}
            >
              {eligibilityInfo.eligible ? (
                <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
              ) : eligibilityInfo.statusType === 'belum_ikut' ? (
                <Lock size={16} className="text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p className="font-black">
                  {eligibilityInfo.eligible
                    ? `Wajib Remidi (Nilai SAS: ${eligibilityInfo.nilaiSas ?? 0} < KKM ${eligibilityInfo.kkm})`
                    : eligibilityInfo.statusType === 'belum_ikut'
                      ? 'Belum Mengikuti Ujian / Foto LJK Belum Terunggah'
                      : `Sudah Tuntas SAS (Nilai: ${eligibilityInfo.nilaiSas ?? 0} ≥ KKM ${eligibilityInfo.kkm})`}
                </p>
                {eligibilityInfo.reason && (
                  <p className="text-[11px] opacity-85">{eligibilityInfo.reason}</p>
                )}
              </div>
            </div>
          )}

          {/* Daftar Room Aktif Cepat */}
          {activeRooms.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Room Tersedia Saat Ini:
              </p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {activeRooms.map((rm) => {
                  const pinVal = rm.pin_remidi || rm.pin_ujian;
                  return (
                    <button
                      key={rm.id}
                      type="button"
                      disabled={blockedByEligibility || pinLoading}
                      onClick={() => onSelectQuickRoom?.(pinVal)}
                      className="w-full p-3 rounded-2xl bg-slate-950 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-500/40 flex items-center justify-between gap-3 text-left transition cursor-pointer disabled:opacity-40"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-black text-white truncate">{rm.judul}</p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={10} /> {formatDurationBadge(rm.durasi_menit)}
                          </span>
                          <span>• Status: {rm.status?.toUpperCase()}</span>
                          {rm.target_kelas && rm.target_kelas !== 'ALL' && (
                            <span className="text-amber-300">• Kelas {rm.target_kelas}</span>
                          )}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 font-mono font-black text-xs shrink-0 flex items-center gap-1">
                        <Play size={11} fill="currentColor" /> {pinVal}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Form Input Token PIN */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!blockedByEligibility) onJoinRoom?.();
            }}
            className="space-y-3"
          >
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">
                Token PIN Sesi (5 Karakter)
              </label>
              <input
                type="text"
                maxLength={10}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.toUpperCase())}
                placeholder="CONTOH: RMD7A"
                disabled={blockedByEligibility}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-2xl px-4 py-3.5 text-center font-mono font-black text-xl tracking-[0.35em] text-amber-300 placeholder:text-slate-600 placeholder:tracking-normal placeholder:text-xs outline-none transition disabled:opacity-40"
              />
            </div>

            <button
              type="submit"
              disabled={pinLoading || !pinInput.trim() || blockedByEligibility}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition cursor-pointer"
            >
              {pinLoading ? (
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : blockedByEligibility ? (
                <Lock size={15} />
              ) : (
                <Sparkles size={15} />
              )}
              <span>
                {blockedByEligibility
                  ? eligibilityInfo?.statusType === 'belum_ikut'
                    ? 'Akses Terkunci — Belum Ikut SAS / Foto LJK Kosong'
                    : 'Sudah Lulus SAS — Tidak Perlu Remidi'
                  : 'Masuk Ruang Evaluasi'}
              </span>
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
            <span>Dilindungi Pengawas Layar Penuh &amp; Anti-Pindah Tab Otomatis</span>
          </div>
        </div>
      </div>
    </div>
  );
}
