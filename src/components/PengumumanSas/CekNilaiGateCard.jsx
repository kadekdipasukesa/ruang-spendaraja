// src/components/PengumumanSas/CekNilaiGateCard.jsx
import React from 'react';
import {
  ShieldCheck, Clock, Lock, KeyRound, SearchCheck, Sparkles, Loader2
} from 'lucide-react';
import { StudentProfileAvatar } from './Top10SasShowcase';

export default function CekNilaiGateCard({
  user,
  hasClickedCheck = false,
  loadingStudentSas = false,
  sudahIkutSas = false,
  hasLjkPhoto = false,
  onOpenLogin,
  onCheckNilai,
}) {
  // 1. Belum Login
  if (!user) {
    return (
      <div className="bg-white/95 backdrop-blur-md rounded-[2rem] border border-slate-200 shadow-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
            <ShieldCheck size={28} />
          </div>
          <div className="space-y-1.5">
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-amber-700 bg-amber-100/80 border border-amber-200 px-2.5 py-0.5 rounded-full">
              Langkah 1 • Login Akun Siswa
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Masuk Akun untuk Membuka Pengumuman Nilai SAS Anda
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xl">
              Silakan login menggunakan nama dan kata sandi akun Spendaraja untuk melakukan konfirmasi keikutsertaan ujian SAS dan memeriksa hasil nilai Anda.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenLogin}
          className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 shrink-0 cursor-pointer inline-flex items-center justify-center gap-2 transition"
        >
          <KeyRound size={16} /> Login Siswa
        </button>
      </div>
    );
  }

  // 2. Sudah Login, tetapi WAJIB klik "Cek Nilai" terlebih dahulu
  if (!hasClickedCheck) {
    return (
      <div className="bg-white/95 backdrop-blur-md rounded-[2rem] border border-amber-300/80 shadow-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <StudentProfileAvatar
              foto={user.foto_profile}
              nama={user.NAMA}
              sizeClass="w-16 h-16 text-lg"
              ringClass="ring-amber-300"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <Sparkles size={11} /> Akun Terverifikasi
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">{user.NAMA}</h2>
              <p className="text-xs font-bold text-slate-500">
                Kelas {user.Kelas} • No. Absen {user['No Absen'] || '-'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loadingStudentSas}
            onClick={onCheckNilai}
            className="px-7 py-4 rounded-2xl bg-gradient-to-r from-[#0c2147] to-[#1a3e80] hover:from-[#122e62] hover:to-[#224f9e] text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-blue-950/20 shrink-0 cursor-pointer inline-flex items-center justify-center gap-2.5 transition active:scale-95 disabled:opacity-50"
          >
            {loadingStudentSas ? <Loader2 size={17} className="animate-spin text-amber-300" /> : <SearchCheck size={18} className="text-amber-300" />}
            <span>{loadingStudentSas ? 'Memeriksa Data SAS...' : 'Cek Nilai & Status Kelulusan'}</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">
          Klik tombol <strong>Cek Nilai &amp; Status Kelulusan</strong> di atas untuk membuka pengumuman kelulusan resmi Anda beserta foto LJK dan peta jawaban PG.
        </p>
      </div>
    );
  }

  // 3. Sudah Klik Cek Nilai, tetapi BELUM ikut ulangan / foto LJK belum ada (TIDAK ADA TOMBOL REMIDI)
  if (!sudahIkutSas) {
    return (
      <div className="bg-white/95 backdrop-blur-md rounded-[2rem] border border-slate-200 shadow-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
              hasLjkPhoto
                ? 'bg-sky-50 border-sky-200 text-sky-600'
                : 'bg-rose-50 border-rose-200 text-rose-600'
            }`}
          >
            {hasLjkPhoto ? <Clock size={26} /> : <Lock size={26} />}
          </div>
          <div className="space-y-1.5">
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
              Konfirmasi Data SAS 2026
            </span>
            <h2 className="text-lg font-black text-slate-900">
              {hasLjkPhoto
                ? 'Foto LJK Sudah Tersimpan — Nilai Sedang Dikoreksi Guru'
                : 'Belum Mengikuti SAS / Foto LJK Belum Tersedia'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xl">
              {hasLjkPhoto
                ? `Arsip LJK milik ${user.NAMA} (${user.Kelas}) sudah masuk di sistem sas_2026 namun belum selesai dinilai guru. Silakan cek kembali beberapa saat lagi.`
                : `Data atas nama ${user.NAMA} (${user.Kelas}) belum memiliki foto LJK maupun hasil ujian di tabel SAS 2026. Detail nilai, peta jawaban, dan akses remidi terkunci.`}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold shrink-0">
          <Lock size={14} className="text-amber-600" /> Terkunci
        </span>
      </div>
    );
  }

  return null;
}
