// src/components/PengumumanSas/KoreksiPgDanEsaiSection.jsx
import React, { useState, useMemo } from 'react';
import {
  ChevronDown, ChevronUp, XCircle, MessageSquareText, BookOpen, FileText
} from 'lucide-react';
import { SOAL_REMIDI_POOL, KUNCI_ESAI_SAS_2026 } from '../Remidi/soal_remidi_pool';

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Bagian Evaluasi Lanjutan di bawah Foto LJK & Peta PG:
 * 1) Koreksi PG yang salah -> Tampilkan soal + jawaban siswa + PEMBAHASAN (TANPA KUNCI JAWABAN!)
 * 2) Koreksi Esai 1-5 -> Tampilkan Catatan Guru + Jawaban Seharusnya (pedoman resmi)
 */
export default function KoreksiPgDanEsaiSection({ sasRecord, onZoomImage }) {
  const [isOpen, setIsOpen] = useState(false);
  const [subTab, setSubTab] = useState('pg'); // 'pg' | 'esai'

  const wrongPgList = useMemo(() => {
    if (!sasRecord) return [];
    const jawabanPG = sasRecord.jawaban_pilihan_ganda || {};

    return SOAL_REMIDI_POOL.reduce((acc, soal) => {
      const studentLetter = String(jawabanPG[String(soal.nomor)] || '').trim().toUpperCase();
      if (studentLetter !== soal.kunci_huruf) {
        const idx = LETTERS.indexOf(studentLetter);
        acc.push({
          ...soal,
          jawabanSiswaHuruf: studentLetter || '-',
          jawabanSiswaTeks: idx >= 0 && soal.opsi[idx] ? soal.opsi[idx] : '(Kosong / Tidak Terisi)',
        });
      }
      return acc;
    }, []);
  }, [sasRecord]);

  if (!sasRecord) return null;

  const kal = sasRecord.parameter_kalibrasi || {};
  const catatanEssay = sasRecord.catatan_essay || kal.catatan_essay || {};
  const skorEssay = sasRecord.skor_essay || {};
  const catatanGuru = sasRecord.catatan_guru || kal.catatan_guru || '';

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
      {/* Tombol Pembuka Bagian Koreksi */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-slate-50/90 transition cursor-pointer"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
            <BookOpen size={20} />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              Lihat Koreksi Jawaban PG ({wrongPgList.length} Salah) &amp; Pembahasan Esai
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Pelajari soal PG yang salah melalui pembahasan (tanpa bocoran huruf kunci), serta catatan guru &amp; pedoman jawaban esai.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-amber-300 font-black text-xs shrink-0">
          <span>{isOpen ? 'Tutup Koreksi' : 'Buka Koreksi'}</span>
          {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-slate-200 p-5 sm:p-7 space-y-5 bg-slate-50/60">
          {/* Sub-Tab Selector PG vs Esai */}
          <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 gap-1">
            <button
              type="button"
              onClick={() => setSubTab('pg')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                subTab === 'pg' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <XCircle size={14} className="text-rose-500" />
              <span>Koreksi PG Salah ({wrongPgList.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('esai')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                subTab === 'esai' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquareText size={14} className="text-emerald-600" />
              <span>Catatan Guru &amp; Jawaban Esai</span>
            </button>
          </div>

          {/* KONTEN TAB 1: KOREKSI PG SALAH + PEMBAHASAN (TANPA KUNCI JAWABAN!) */}
          {subTab === 'pg' && (
            <div className="space-y-4">
              {wrongPgList.length === 0 ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center text-sm font-bold">
                  Luar biasa! Tidak ada satu pun soal Pilihan Ganda yang salah.
                </div>
              ) : (
                wrongPgList.map((s) => (
                  <div
                    key={s.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-black text-xs">
                        Soal No. {s.nomor} • {s.kategori}
                      </span>
                      <span className="text-xs font-bold text-rose-600">
                        Jawaban Kamu: {s.jawabanSiswaHuruf}
                      </span>
                    </div>

                    <p className="text-sm text-slate-800 font-semibold whitespace-pre-line leading-relaxed">
                      {s.teks}
                    </p>

                    {s.gambar && (
                      <img
                        src={s.gambar}
                        alt={`Gambar Soal ${s.nomor}`}
                        onClick={() => onZoomImage?.({ url: s.gambar, title: `Gambar Soal No. ${s.nomor}` })}
                        className="max-h-52 rounded-xl bg-white p-1.5 border border-slate-200 object-contain cursor-zoom-in"
                      />
                    )}

                    {s.tabel && (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700 font-black">
                              {s.tabel.headers.map((h, i) => (
                                <th key={i} className="px-3 py-2 border-b border-slate-200">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {s.tabel.rows.map((r, ri) => (
                              <tr key={ri}>
                                {r.map((c, ci) => <td key={ci} className="px-3 py-2">{c}</td>)}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-rose-50/80 border border-rose-200 text-xs">
                      <span className="text-[10px] text-rose-700 font-black uppercase block mb-0.5">
                        Jawaban Kamu ({s.jawabanSiswaHuruf}) — Belum Tepat:
                      </span>
                      <span className="text-rose-900 font-semibold">{s.jawabanSiswaTeks}</span>
                    </div>

                    {s.pembahasan && (
                      <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-slate-700 leading-relaxed">
                        <strong className="text-amber-900">Pembahasan Konsep: </strong>
                        {s.pembahasan}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* KONTEN TAB 2: ESAI -> CATATAN GURU & JAWABAN SEHARUSNYA (PEDOMAN RESMI) */}
          {subTab === 'esai' && (
            <div className="space-y-4">
              {catatanGuru && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 whitespace-pre-line leading-relaxed font-medium">
                  <strong className="block text-[11px] uppercase tracking-wider text-amber-800 mb-1">
                    Ringkasan Catatan Guru:
                  </strong>
                  {catatanGuru}
                </div>
              )}

              <div className="space-y-3">
                {KUNCI_ESAI_SAS_2026.map((item) => {
                  const ns = String(item.nomor);
                  const noteGuru = catatanEssay[ns] || '';
                  const pt = skorEssay[ns];

                  return (
                    <div key={ns} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                          <FileText size={14} className="text-amber-500" />
                          {item.judul}
                        </h4>
                        {pt !== undefined && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono font-bold text-xs">
                            Skor Anda: {pt}/10
                          </span>
                        )}
                      </div>

                      {/* Catatan Guru Per Soal */}
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs">
                        <span className="text-[10px] font-black uppercase text-amber-800 block mb-0.5">
                          Catatan Guru:
                        </span>
                        <span className="text-slate-700 font-medium">
                          {noteGuru || 'Lihat foto LJK di atas untuk tulisan tangan asli Anda.'}
                        </span>
                      </div>

                      {/* Jawaban Seharusnya (Pedoman Resmi) */}
                      <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs whitespace-pre-line leading-relaxed">
                        <span className="text-[10px] font-black uppercase text-emerald-800 block mb-1">
                          Jawaban Seharusnya (Pedoman Penskoran):
                        </span>
                        <span className="text-emerald-950 font-medium">{item.jawabanSeharusnya}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
