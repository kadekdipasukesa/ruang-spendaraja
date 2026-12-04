// src/components/SAS/EssayGradingSection.jsx
import React from 'react';
import {
  ClipboardEdit, Settings, Layers, Camera, UploadCloud, ZoomIn,
  Sparkles, Loader2, Trash2, MessageSquareText, RotateCw
} from 'lucide-react';

// Panduan Soal & Kunci Jawaban Resmi Esai Informatika SAS Ganjil 2026/2027 (Standar Skala 0 - 10)
export const RUBRIK_ESAI_INFO = {
  "1": {
    judul: "Soal 1: Pemotongan Kayu Kibo & Koko",
    soal: "Kibo memiliki beberapa batang kayu yang panjangnya 10 cm per batang. Koko meminta potongan kayu 4 cm (5 buah) dan 3 cm (5 buah). Berapa jumlah minimal batang kayu 10 cm yang harus dipotong Kibo? Tuliskan cara pembagian potongannya!",
    rubrikDefault: "Total kebutuhan: 35 cm. Pembagian optimal 4 batang: (1) 4+3+3=10, (2) 4+3+3=10, (3) 4+4=8, (4) 4+3=7. Kesimpulan: minimal 4 batang.",
    maxPoin: 10
  },
  "2": {
    judul: "Soal 2: Pengelompokan Perangkat Keras (IPO)",
    soal: "Kelompokkanlah 6 perangkat keras berikut ke dalam kategori Input, Process, atau Output dengan tepat: Keyboard, Monitor, Processor (CPU), Mouse, Printer, dan Memori RAM!",
    rubrikDefault: "Input: Keyboard, Mouse | Process: Processor (CPU), Memori RAM | Output: Monitor, Printer (6 item benar = 10 pt).",
    maxPoin: 10
  },
  "3": {
    judul: "Soal 3: Kode ASCII 'Z' & Biner 8-Bit",
    soal: "Dalam standar ASCII, 'A'=65, 'B'=66, 'C'=67, 'D'=68, 'E'=69. Apabila menekan huruf 'Z', tuliskan kode bilangan biner 8-bit yang dikirimkan ke komputer beserta langkah perhitungannya!",
    rubrikDefault: "Desimal Z = 65 + 25 = 90. Biner 8-bit = 01011010 (90 = 64+16+8+2 atau pembagian 2 berulang). Jika hanya tulis 90 tanpa biner: maks 3 pt.",
    maxPoin: 10
  },
  "4": {
    judul: "Soal 4: Jenis Isi Berkas & Aplikasi Pembuka",
    soal: "Sebutkan jenis isi berkas dan nama program aplikasi yang tepat untuk membuka: (1) Laporan_Cerpen.docx, (2) Tabel_Kas_Kelas.xlsx, (3) Foto_Upacara.jpg, dan (4) Slide_Presentasi.pptx!",
    rubrikDefault: "(1) Dokumen teks -> Word/Docs; (2) Lembar kerja angka -> Excel/Sheets; (3) Citra/gambar -> Photos/Paint/Photoshop; (4) Presentasi -> PowerPoint/Slides (@2.5 pt).",
    maxPoin: 10
  },
  "5": {
    judul: "Soal 5: Beban Memori Penuh & Solusi (Made)",
    soal: "Made membuka dokumen, 15 tab browser, musik, dan edit video bersamaan sehingga komputer hang/lambat. Komponen memori apakah yang penuh, dan apa tindakan paling tepat?",
    rubrikDefault: "Memori penuh: Memori utama / RAM (5 pt). Solusi: Tutup sebagian tab browser/aplikasi tak terpakai atau End Task via Task Manager (5 pt).",
    maxPoin: 10
  }
};

export default function EssayGradingSection({
  bobotEssay,
  jawabanEssay,
  setJawabanEssay,
  skorEssay,
  setSkorEssay,
  catatanEssay,
  setCatatanEssay,
  catatanGuru = '',
  setCatatanGuru,
  fotoLjkBelakangUrl,
  isAiLoadingBelakang,
  isAiLoadingEssay,
  onGenerateEssayAI,
  onOpenBobotModal,
  onOpenCameraBelakang,
  onSelectFileBelakang,
  onScanBelakangAI,
  onRemoveBelakang,
  onZoomImage
}) {
  const hasEssayText = Object.values(jawabanEssay || {}).some((v) => String(v || '').trim().length > 0);

  return (
    <div className="mb-8">
      {/* Header Section Esai + Tombol Generate Nilai Esai (AI) Terpisah */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <ClipboardEdit size={18} className="text-amber-500" />
            Bagian II. Penilaian Soal Esai (5 Butir)
          </h3>
          <p className="text-[11px] text-slate-400">
            Skala standar 0–10 per soal. Gunakan tombol di samping untuk {hasEssayText ? 'menilai ulang teks gabungan depan/belakang' : 'memindai bagian esai halaman 1 saja jika PG diklik manual'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            disabled={isAiLoadingEssay}
            onClick={onGenerateEssayAI}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow-md shadow-amber-500/20 transition-all"
            title={hasEssayText ? 'Hitung ulang skor 0-10 & catatan guru dari transkrip teks esai di bawah (tanpa kirim gambar)' : 'Baca & nilai bagian esai dari foto halaman 1 tanpa membaca PG'}
          >
            {isAiLoadingEssay ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Sparkles size={14} />
            )}
            <span>
              {isAiLoadingEssay
                ? 'Menilai Esai...'
                : hasEssayText
                  ? 'Nilai Ulang Esai dari Teks (AI)'
                  : 'Scan & Nilai Esai Hal. 1 (AI)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenBobotModal}
            className="inline-flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs uppercase rounded-xl transition-colors"
          >
            <Settings size={13} /> Atur Bobot
          </button>
        </div>
      </div>

      {/* KARTU KHUSUS: LEMBAR BELAKANG KERTAS (ESAI LANJUTAN) */}
      <div className="mb-6 p-4 sm:p-5 bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30 shrink-0">
              <Layers size={22} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                Lembar Belakang Kertas (Lanjutan Esai)
                {fotoLjkBelakangUrl && (
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] rounded-full font-bold">
                    Tersedia
                  </span>
                )}
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Unggah foto belakang tanpa boros token — klik tombol AI di sampingnya hanya jika ingin membaca tulisannya.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCameraBelakang}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl transition-colors shadow-md shadow-amber-500/20"
            >
              <Camera size={14} /> Foto Belakang
            </button>

            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-colors">
              <UploadCloud size={14} /> Upload File
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onSelectFileBelakang}
              />
            </label>
          </div>
        </div>

        {/* Preview Lembar Belakang + Tombol Baca Esai Belakang AI tepat di samping gambar */}
        {fotoLjkBelakangUrl && (
          <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div
              onClick={() => onZoomImage(fotoLjkBelakangUrl)}
              className="relative w-32 h-40 rounded-2xl overflow-hidden border-2 border-slate-700 hover:border-amber-400 cursor-zoom-in group shrink-0 bg-black"
            >
              <img
                src={fotoLjkBelakangUrl}
                alt="Foto LJK Belakang"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <ZoomIn size={22} className="text-white" />
              </div>
            </div>

            <div className="flex-1 space-y-2.5">
              <p className="text-xs font-bold text-slate-300">
                Pratinjau halaman belakang siap diperiksa. Klik gambar untuk zoom atau tekan tombol AI di bawah untuk menyalin tulisan tangannya:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isAiLoadingBelakang}
                  onClick={onScanBelakangAI}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-black text-xs rounded-xl transition-colors shadow-lg shadow-emerald-500/20"
                >
                  {isAiLoadingBelakang ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Sparkles size={14} />
                  )}
                  {isAiLoadingBelakang ? 'Membaca Esai Belakang...' : 'Baca Esai Belakang (AI)'}
                </button>

                <button
                  type="button"
                  onClick={() => onZoomImage(fotoLjkBelakangUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700"
                >
                  <ZoomIn size={14} /> Zoom Penuh
                </button>

                <button
                  type="button"
                  onClick={onRemoveBelakang}
                  className="inline-flex items-center gap-1 px-3 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-xs rounded-xl border border-rose-500/30"
                >
                  <Trash2 size={13} /> Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5 KARTU FORM ESAI */}
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((no) => {
          const noStr = no.toString();
          const info = RUBRIK_ESAI_INFO[noStr] || { judul: `Soal Esai ${no}`, soal: '', rubrikDefault: '', maxPoin: 10 };
          const maxBobot = bobotEssay[noStr] || info.maxPoin;

          return (
            <div key={no} className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                <div>
                  <span className="font-black text-xs text-slate-800 uppercase tracking-wide">
                    {info.judul}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">{info.soal}</p>
                </div>
                <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-black rounded-lg text-xs self-start sm:self-auto shrink-0">
                  Max: {maxBobot} pt
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                {/* Transkripsi Tulisan Tangan Siswa */}
                <div className="lg:col-span-2 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                    Transkrip Tulisan Tangan Siswa (Depan / Belakang)
                  </label>
                  <textarea
                    rows="2"
                    value={jawabanEssay[noStr] || ''}
                    onChange={(e) => setJawabanEssay({ ...jawabanEssay, [noStr]: e.target.value })}
                    className="w-full bg-white p-2.5 text-xs font-bold rounded-xl border border-slate-200 outline-none focus:border-amber-500"
                    placeholder={`Salin jawaban nomor ${no} di sini...`}
                  />
                  <p className="text-[10px] text-slate-400 italic">
                    Rubrik: {info.rubrikDefault}
                  </p>
                </div>

                {/* Input Skor Esai */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                    Skor Diberikan (0 - {maxBobot})
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={maxBobot}
                      value={skorEssay[noStr] || 0}
                      onChange={(e) => {
                        const val = Math.min(maxBobot, Math.max(0, Number(e.target.value)));
                        setSkorEssay({ ...skorEssay, [noStr]: val });
                      }}
                      className="w-20 bg-white px-3 py-2 text-sm font-black text-center rounded-xl border border-slate-200 outline-none focus:border-amber-500"
                    />
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setSkorEssay({ ...skorEssay, [noStr]: maxBobot })}
                        className="px-2 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-black text-[10px] rounded-lg"
                        title="Beri Nilai Maksimal"
                      >
                        {maxBobot}
                      </button>
                      {maxBobot >= 10 && (
                        <button
                          type="button"
                          onClick={() => setSkorEssay({ ...skorEssay, [noStr]: 8 })}
                          className="px-2 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 font-black text-[10px] rounded-lg"
                        >
                          8
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSkorEssay({ ...skorEssay, [noStr]: Math.round(maxBobot / 2) })}
                        className="px-2 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] rounded-lg"
                        title="Beri Setengah Nilai"
                      >
                        {Math.round(maxBobot / 2)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSkorEssay({ ...skorEssay, [noStr]: 0 })}
                        className="px-2 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[10px] rounded-lg"
                        title="Beri Nilai 0"
                      >
                        0
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Catatan Guru / Alasan Nilai Singkat dengan Emotikon */}
              <div className="pt-2.5 border-t border-slate-200/70">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Sparkles size={12} className="text-amber-500" />
                    Catatan Guru & Alasan Nilai (1 Kalimat & Emotikon)
                  </label>
                  <div className="flex items-center gap-1">
                    {['✨', '💡', '🎯', '👍', '⚠️', '❌'].map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => {
                          const current = (catatanEssay[noStr] || '').trim();
                          const clean = current.replace(/^[^\w\s]+/g, '').trim();
                          setCatatanEssay({ ...catatanEssay, [noStr]: `${emo} ${clean}` });
                        }}
                        className="px-1.5 py-0.5 bg-white hover:bg-slate-200 border border-slate-200 rounded-lg text-xs transition-colors shadow-2xs"
                        title={`Sisipkan emotikon ${emo}`}
                      >
                        {emo}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={catatanEssay[noStr] || ''}
                  onChange={(e) => setCatatanEssay({ ...catatanEssay, [noStr]: e.target.value })}
                  className="w-full bg-white px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 outline-none focus:border-amber-500 text-slate-800 placeholder:text-slate-400"
                  placeholder={`✨ Contoh: Jawaban nomor ${no} sangat tepat dan penjelasannya runtut.`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* CATATAN UMUM / RINGKASAN GURU (KOLOM catatan_guru) */}
      {typeof setCatatanGuru === 'function' && (
        <div className="mt-5 p-4 sm:p-5 bg-amber-50/60 rounded-2xl border border-amber-200/80 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <MessageSquareText size={15} className="text-amber-600" />
              Catatan Guru Keseluruhan (Tersimpan di <code className="text-amber-700">catatan_guru</code>)
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const lines = [];
                  for (let i = 1; i <= 5; i++) {
                    const ns = String(i);
                    const komen = catatanEssay[ns];
                    if (komen && komen.trim()) {
                      lines.push(`[Soal ${i}] ${komen.trim()} (Skor: ${skorEssay[ns] || 0}/${bobotEssay[ns] || 10})`);
                    }
                  }
                  if (lines.length > 0) setCatatanGuru(lines.join('\n'));
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-[10px] rounded-lg transition-colors"
                title="Salin ringkasan catatan per soal esai ke kotak Catatan Guru ini"
              >
                <RotateCw size={11} /> Tarik Rekap Esai
              </button>
              {['✨', '👍', '🎯', '📝', '⚠️'].map((emo) => (
                <button
                  key={emo}
                  type="button"
                  onClick={() => setCatatanGuru(`${emo} ${(catatanGuru || '').trim()}`.trim())}
                  className="px-1.5 py-0.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs"
                  title={`Tambah emotikon ${emo}`}
                >
                  {emo}
                </button>
              ))}
            </div>
          </div>
          <textarea
            rows="3"
            value={catatanGuru || ''}
            onChange={(e) => setCatatanGuru(e.target.value)}
            className="w-full bg-white px-3.5 py-2.5 text-xs font-medium rounded-xl border border-amber-200/90 outline-none focus:border-amber-500 text-slate-800 placeholder:text-slate-400"
            placeholder="Catatan guru untuk siswa ini (otomatis dimuat dari database sas_2026 atau isi/ubah di sini)..."
          />
        </div>
      )}
    </div>
  );
}
