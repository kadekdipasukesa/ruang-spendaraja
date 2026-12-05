// src/components/PengumumanSas/PengumumanHeader.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Home, BookOpen, RefreshCw, LogOut, KeyRound } from 'lucide-react';
import logoSpendaraja from '../../assets/pengumuman/logo-spendaraja.png';
import { StudentProfileAvatar } from './Top10SasShowcase';
import { KKM_SAS_INFORMATIKA } from '../../hooks/PengumumanSas/usePengumumanData';

function HeaderNavIcon({ to, onClick, icon: Icon, tooltip, className = 'bg-white/10 hover:bg-white/20 border-white/15 text-white' }) {
  const inner = (
    <span className="relative group inline-flex items-center">
      <span className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${className}`}>
        <Icon size={15} />
      </span>
      {tooltip && (
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white text-[10px] font-bold whitespace-nowrap shadow-xl z-40">
          {tooltip}
        </span>
      )}
    </span>
  );

  if (to) {
    return (
      <Link to={to} aria-label={tooltip} title={tooltip}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={tooltip} title={tooltip}>
      {inner}
    </button>
  );
}

export default function PengumumanHeader({
  user,
  loadingStudentSas,
  onRefreshStudent,
  onLogout,
  onOpenLogin,
}) {
  return (
    <div className="bg-gradient-to-br from-[#061229]/95 via-[#0c2147]/92 to-[#132f66]/92 backdrop-blur-md text-white border-b-4 border-amber-400 shadow-lg relative overflow-visible">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-7 sm:pt-4 sm:pb-8 relative z-10 space-y-3 sm:space-y-4">
        {/* Bar Navigasi Ikon Ramping */}
        <nav className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <HeaderNavIcon to="/" icon={Home} tooltip="Beranda" />
            <HeaderNavIcon to="/ruang-belajar" icon={BookOpen} tooltip="Ruang Belajar" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {user ? (
              <>
                <div
                  title={`${user.NAMA} (${user.Kelas} • Absen ${user['No Absen'] || '-'})`}
                  className="inline-flex items-center gap-2 px-2 py-1 rounded-xl bg-white/10 border border-white/15"
                >
                  <StudentProfileAvatar foto={user.foto_profile} nama={user.NAMA} sizeClass="w-6 h-6 sm:w-7 sm:h-7 text-[10px]" ringClass="ring-amber-400" />
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-black text-white leading-tight max-w-[140px] truncate">{user.NAMA}</p>
                    <p className="text-[10px] text-amber-200 font-medium">{user.Kelas}</p>
                  </div>
                </div>
                <HeaderNavIcon
                  onClick={onRefreshStudent}
                  icon={({ size }) => <RefreshCw size={size} className={loadingStudentSas ? 'animate-spin' : ''} />}
                  tooltip="Segarkan Data SAS"
                />
                <HeaderNavIcon
                  onClick={onLogout}
                  icon={LogOut}
                  tooltip="Ganti Akun / Keluar"
                  className="bg-rose-500/20 hover:bg-rose-500/35 border-rose-400/30 text-rose-200"
                />
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                title="Login Siswa"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer"
              >
                <KeyRound size={14} />
                <span>Login</span>
              </button>
            )}
          </div>
        </nav>

        {/* Judul Kompak & Proporsional di HP maupun Desktop */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white/95 p-1 border border-amber-300/80 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0 overflow-hidden">
              <img
                src={logoSpendaraja}
                alt="Logo SMP Negeri 2 Singaraja"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-amber-300 truncate">
                Informatika VII • SAS 2026
              </p>
              <h1 className="text-base sm:text-2xl font-black tracking-tight text-white leading-snug truncate">
                Pengumuman Nilai SAS
              </h1>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-amber-300/35 text-amber-300 font-mono font-black text-[10px] sm:text-xs shrink-0">
            KKM {KKM_SAS_INFORMATIKA}
          </span>
        </div>
      </div>
    </div>
  );
}
