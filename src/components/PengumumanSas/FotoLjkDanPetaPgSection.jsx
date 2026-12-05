// src/components/PengumumanSas/FotoLjkDanPetaPgSection.jsx
import React from 'react';
import { Image as ImageIcon, ZoomIn, CheckCircle2, ExternalLink, Lock, Clock } from 'lucide-react';
import { SOAL_REMIDI_POOL } from '../Remidi/soal_remidi_pool';
import { usePgMapUnlockStatus } from '../../utils/sasReleaseLock';

/**
 * Tampilan default saat siswa membuka hasil SAS:
 * 1) Foto Lembar LJK Asli (Depan / Belakang)
 * 2) Peta Jawaban PG 1-50 (Status Benar/Salah TANPA membeberkan kunci jawaban yang benar pada soal salah)
 */
export default function FotoLjkDanPetaPgSection({
  sasRecord,
  onZoomImage,
}) {
  const { isUnlocked: isPgMapUnlocked, unlockLabel, remainingText } = usePgMapUnlockStatus();

  if (!sasRecord) return null;

  const kal = sasRecord.parameter_kalibrasi || {};
  const frontLjkUrl = sasRecord.file_id_drive || kal.foto_depan_url || null;
  const backLjkUrl = kal.foto_belakang_url || null;
  const jawabanPG = sasRecord.jawaban_pilihan_ganda || {};

  let benarCount = 0;
  let salahCount = 0;
  let kosongCount = 0;

  const pgGridItems = SOAL_REMIDI_POOL.map((soal) => {
    const noStr = String(soal.nomor);
    const ans = String(jawabanPG[noStr] || '').trim().toUpperCase();
    let status = 'kosong';
    if (!ans) {
      kosongCount++;
    } else if (ans === soal.kunci_huruf) {
      status = 'benar';
      benarCount++;
    } else {
      status = 'salah';
      salahCount++;
    }
    return { noStr, ans, status };
  });

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-[2rem] border border-slate-200 shadow-xl p-6 sm:p-7 space-y-6">
      {/* 1. Foto Arsip LJK Asli */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ImageIcon size={18} className="text-amber-600" />
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Foto Lembar Jawaban Asli (LJK)
              </h3>
              <p className="text-[11px] text-slate-500">
                Klik foto untuk memperbesar tampilan tulisan asli Anda
              </p>
            </div>
          </div>
        </div>

        {!frontLjkUrl && !backLjkUrl ? (
          <p className="text-xs text-slate-400 py-6 text-center bg-slate-50 rounded-2xl border border-slate-200">
            Foto LJK belum terunggah.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {frontLjkUrl && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center gap-3.5">
                <div
                  onClick={() => onZoomImage?.({ url: frontLjkUrl, title: 'LJK Halaman Depan (PG & Esai)' })}
                  className="w-20 h-24 rounded-xl overflow-hidden border border-slate-300 bg-white shrink-0 cursor-zoom-in relative group"
                >
                  <img src={frontLjkUrl} alt="LJK Depan" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <ZoomIn size={18} className="text-white" />
                  </div>
                </div>
                <div className="min-w-0 space-y-1.5">
                  <p className="text-xs font-black text-slate-800">Halaman Depan (PG &amp; Esai)</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onZoomImage?.({ url: frontLjkUrl, title: 'LJK Halaman Depan (PG & Esai)' })}
                      className="text-[11px] font-bold text-amber-600 hover:text-amber-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ZoomIn size={12} /> Perbesar Foto
                    </button>
                    <a
                      href={frontLjkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-700 inline-flex items-center gap-1"
                    >
                      <ExternalLink size={12} /> Tab Baru
                    </a>
                  </div>
                </div>
              </div>
            )}

            {backLjkUrl && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center gap-3.5">
                <div
                  onClick={() => onZoomImage?.({ url: backLjkUrl, title: 'LJK Halaman Belakang (Esai Lanjutan)' })}
                  className="w-20 h-24 rounded-xl overflow-hidden border border-slate-300 bg-white shrink-0 cursor-zoom-in relative group"
                >
                  <img src={backLjkUrl} alt="LJK Belakang" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <ZoomIn size={18} className="text-white" />
                  </div>
                </div>
                <div className="min-w-0 space-y-1.5">
                  <p className="text-xs font-black text-slate-800">Halaman Belakang (Lanjutan Esai)</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onZoomImage?.({ url: backLjkUrl, title: 'LJK Halaman Belakang (Esai Lanjutan)' })}
                      className="text-[11px] font-bold text-amber-600 hover:text-amber-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ZoomIn size={12} /> Perbesar Foto
                    </button>
                    <a
                      href={backLjkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-700 inline-flex items-center gap-1"
                    >
                      <ExternalLink size={12} /> Tab Baru
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Peta Jawaban PG 1-50 (Terkunci otomatis s.d. 8 Desember 2026 00:00 WITA) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            {isPgMapUnlocked ? (
              <CheckCircle2 size={16} className="text-emerald-500" />
            ) : (
              <Lock size={16} className="text-amber-600" />
            )}
            Peta Jawaban Pilihan Ganda (50 Butir)
          </h3>

          {isPgMapUnlocked ? (
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="text-emerald-600">● {benarCount} Benar</span>
              <span className="text-rose-600">● {salahCount} Salah</span>
              {kosongCount > 0 && <span className="text-slate-400">● {kosongCount} Kosong</span>}
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold text-[11px]">
              <Lock size={12} /> Terkunci Sementara
            </span>
          )}
        </div>

        {isPgMapUnlocked ? (
          <>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {pgGridItems.map((item) => {
                const isRight = item.status === 'benar';
                const isWrong = item.status === 'salah';
                return (
                  <div
                    key={item.noStr}
                    className={`p-2 rounded-xl border text-center text-[11px] font-bold transition-colors ${
                      isRight
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : isWrong
                          ? 'bg-rose-50 border-rose-200 text-rose-800'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                    title={`No. ${item.noStr} | Jawaban Anda: ${item.ans || '-'} | Status: ${item.status.toUpperCase()}`}
                  >
                    <div className="text-[9px] opacity-60 leading-none mb-1">{item.noStr}</div>
                    <div className="font-black leading-none font-mono">{item.ans || '-'}</div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 italic">
              Kotak hijau menandakan jawaban Anda tepat, sedangkan kotak merah/abu-abu menunjukkan butir yang keliru atau belum terisi. Kunci jawaban disembunyikan sebagai persiapan remidi.
            </p>
          </>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-amber-200 bg-gradient-to-br from-amber-50/90 via-white to-slate-50 p-6 sm:p-7 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shadow-xs">
              <Lock size={22} />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h4 className="text-sm font-black text-slate-900">
                Peta Jawaban Pilihan Ganda (50 Butir) Masih Dikunci
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Rincian jawaban benar/salah per nomor soal masih disembunyikan sementara dan akan terbuka secara otomatis sesuai jadwal berikut:
              </p>
            </div>
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 text-amber-300 text-xs font-bold shadow-sm">
              <Clock size={14} />
              <span>{unlockLabel}</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-200 text-[10px] font-mono">
                {remainingText}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
