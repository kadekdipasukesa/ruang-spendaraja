import React from 'react';
import { ShieldCheck, X, Loader2, Save, Award, CheckCircle2, FileText } from 'lucide-react';

export default function PreviewModal({ 
  siswa, 
  mapel, 
  hasilPG, 
  skorEssay, 
  jawabanEssay, 
  catatanEssay = {},
  catatanGuru = '',
  bobotEssay = {},
  koreksiTerdeteksi = [],
  fileIdDrive = null,
  fileIdDriveBelakang = null,
  onClose, 
  onConfirm, 
  loading 
}) {
  const totalSkorEssay = Object.values(skorEssay).reduce((a, b) => Number(a) + Number(b), 0);
  const totalEssayItems = Object.keys(skorEssay).length;
  const totalBobotEssay = Object.values(bobotEssay).reduce((a, b) => Number(a) + Number(b), 0) || 50;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Kepala Modal */}
        <div className="bg-slate-50 border-b border-slate-100 p-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-emerald-500" size={22} />
            <div>
              <h3 className="font-black text-sm uppercase tracking-wider text-slate-800">Validasi & Konfirmasi Nilai SAS</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase">SMP Negeri 2 Singaraja — Semester Ganjil 2026/2027</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Konten Utama */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Identitas Siswa */}
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Identitas Siswa</p>
            <div className="bg-slate-50 p-4 rounded-2xl text-xs space-y-1.5 font-bold text-slate-700 border border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Nama Lengkap:</span>
                <span className="text-slate-900 font-black text-sm">{siswa?.NAMA || '-'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Kelas / No. Absen:</span>
                <span className="text-slate-900 font-black">Kelas {siswa?.Kelas || '-'} / Absen {siswa?.['No Absen'] || '-'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Mata Pelajaran:</span>
                <span className="inline-block px-2.5 py-0.5 bg-slate-900 text-white rounded-md text-[11px] font-black">{mapel}</span>
              </div>
              {fileIdDrive && (
                <div className="flex justify-between items-center pt-1 border-t border-slate-200/60 text-[10px]">
                  <span className="text-slate-400">Arsip Lembar Depan:</span>
                  <a href={fileIdDrive} target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:underline font-mono truncate max-w-[200px]">
                    Lihat Foto Depan ↗
                  </a>
                </div>
              )}
              {fileIdDriveBelakang && (
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-slate-400">Arsip Lembar Belakang:</span>
                  <a href={fileIdDriveBelakang} target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:underline font-mono truncate max-w-[200px]">
                    Lihat Foto Belakang ↗
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Kartu Skor Utama Skala 100 */}
          <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-3xl p-5 text-white shadow-xl shadow-amber-500/20 text-center relative overflow-hidden">
            <div className="absolute top-2 right-3 opacity-15 pointer-events-none">
              <Award size={100} />
            </div>
            <p className="text-xs font-black uppercase tracking-wider text-amber-100">
              Nilai Akhir Sumatif (Skala 100) • Mode {hasilPG.formulaMode ? hasilPG.formulaMode.replace('_', ':') : '85:15'}
            </p>
            <div className="text-5xl font-black my-1 tracking-tight">
              {hasilPG.nilai}
            </div>
            <p className="text-[11px] text-amber-100 font-bold">
              PG: +{hasilPG.kontribusiPG} pt • Esai: +{hasilPG.kontribusiEssay} pt
            </p>
          </div>

          {/* Rincian Komponen Skor */}
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Rincian Komponen Nilai</p>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="border border-slate-200/80 p-3.5 rounded-2xl bg-white shadow-sm">
                <p className="text-[9px] font-black text-slate-400 uppercase">Pilihan Ganda (50 Soal)</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{hasilPG.benar}</p>
                <p className="text-[10px] text-emerald-600 font-bold mt-0.5">
                  {hasilPG.benar} Benar • +{hasilPG.kontribusiPG} pt rapor
                </p>
              </div>
              <div className="border border-slate-200/80 p-3.5 rounded-2xl bg-white shadow-sm">
                <p className="text-[9px] font-black text-slate-400 uppercase">Esai (Skor Murni)</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{totalSkorEssay} / {totalBobotEssay}</p>
                <p className="text-[10px] text-amber-600 font-bold mt-0.5">
                  Standar 0-10 • +{hasilPG.kontribusiEssay} pt rapor
                </p>
              </div>
            </div>
          </div>

          {/* Rincian Jawaban Esai & Catatan Guru */}
          {totalEssayItems > 0 && (
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                Nilai & Catatan Guru Per Butir Esai (1 Kalimat & Emotikon)
              </p>
              <div className="space-y-2">
                {Object.keys(skorEssay).map(no => {
                  const maxPt = bobotEssay[no] || 10;
                  const komen = catatanEssay[no] || '';
                  return (
                    <div key={no} className="p-3 bg-slate-50 rounded-2xl text-xs border border-slate-200/80 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-slate-800">Soal Esai {no}</span>
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-black rounded-lg text-xs">
                          {skorEssay[no] || 0} / {maxPt} pt
                        </span>
                      </div>
                      {jawabanEssay[no] && (
                        <p className="font-mono text-slate-500 text-[11px] italic bg-white p-2 rounded-lg border border-slate-100 line-clamp-2">
                          "{jawabanEssay[no]}"
                        </p>
                      )}
                      {komen ? (
                        <p className="text-[11px] font-medium text-slate-700 bg-amber-50/80 p-2 rounded-lg border border-amber-200/60">
                          {komen}
                        </p>
                      ) : (
                        <p className="text-[10px] text-slate-400 italic">Belum ada catatan guru untuk nomor ini.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Catatan Guru Keseluruhan */}
          {catatanGuru && catatanGuru.trim() && (
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                Catatan Guru Keseluruhan
              </p>
              <div className="p-3 bg-amber-50/70 rounded-2xl text-xs border border-amber-200/80 text-slate-800 whitespace-pre-line font-medium">
                {catatanGuru}
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 pt-3 text-center">
            <p className="text-[10px] text-slate-400 font-medium italic">
              Data nilai akan otomatis disimpan ke tabel Supabase <strong>sas_2026</strong> lengkap dengan kalibrasi LJK dan tautan Cloudinary.
            </p>
          </div>
        </div>

        {/* Kaki Tombol Aksi */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 bg-white text-slate-700 font-black text-xs uppercase tracking-wider py-3.5 rounded-xl border border-slate-200 hover:bg-slate-100 transition-all disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-900 font-black text-xs uppercase tracking-wider py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-amber-500/10 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : <><Save size={16} /> Konfirmasi & Simpan Nilai</>}
          </button>
        </div>

      </div>
    </div>
  );
}
