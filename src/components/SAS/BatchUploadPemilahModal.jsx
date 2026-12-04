// src/components/SAS/BatchUploadPemilahModal.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../lib/supabaseClient';
import { KELAS_7_LIST, normalizeKelas7 } from '../../utils/sasGradingHelper';
import { uploadSasLjkStructured } from '../../utils/sasCloudinaryUpload';
import {
  X, UploadCloud, Images, ArrowRight, RotateCcw, CheckCircle2,
  Loader2, ChevronLeft, ChevronRight, Layers, Search, Sparkles, AlertCircle
} from 'lucide-react';

export default function BatchUploadPemilahModal({ mapel = 'Informatika', onClose }) {
  const [selectedKelas, setSelectedKelas] = useState('7.1');
  const [classStudents, setClassStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Daftar file foto yang dipilih: [{ id, file, previewUrl, name, siswaId, sisi }]
  const [photos, setPhotos] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lastAssignedSiswaId, setLastAssignedSiswaId] = useState(null);
  const [searchStudent, setSearchStudent] = useState('');

  // Status proses upload batch
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0, text: '' });
  const [uploadResult, setUploadResult] = useState(null);

  // Cleanup ObjectURL saat unmount
  useEffect(() => {
    return () => {
      photos.forEach((p) => {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Muat daftar siswa per kelas terpilih
  useEffect(() => {
    let active = true;
    async function loadStudents() {
      setLoadingStudents(true);
      try {
        let all = [];
        let from = 0;
        const step = 1000;
        while (true) {
          const { data, error } = await supabase
            .from('master_siswa')
            .select('id, NAMA, Kelas, "No Absen"')
            .range(from, from + step - 1);
          if (error) throw error;
          if (!data || data.length === 0) break;
          all = all.concat(data);
          if (data.length < step) break;
          from += step;
        }

        const filtered = all
          .filter((s) => normalizeKelas7(s.Kelas) === selectedKelas)
          .sort((a, b) => {
            const absA = parseInt(a['No Absen'], 10) || 999;
            const absB = parseInt(b['No Absen'], 10) || 999;
            if (absA !== absB) return absA - absB;
            return (a.NAMA || '').localeCompare(b.NAMA || '');
          });

        if (active) {
          setClassStudents(filtered);
        }
      } catch (err) {
        console.error('Gagal memuat siswa kelas:', err);
      } finally {
        if (active) setLoadingStudents(false);
      }
    }
    loadStudents();
    return () => { active = false; };
  }, [selectedKelas]);

  // Tambah foto batch dari CamScanner (diurutkan otomatis berdasarkan nama/timestamp)
  const handleSelectBatchFiles = (e) => {
    const rawFiles = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (rawFiles.length === 0) return;

    rawFiles.sort((a, b) => {
      const nameCompare = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
      if (nameCompare !== 0) return nameCompare;
      return a.lastModified - b.lastModified;
    });

    const items = rawFiles.map((file, idx) => ({
      id: `${Date.now()}_${idx}_${file.name}`,
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      siswaId: null,
      sisi: 'depan'
    }));

    setPhotos((prev) => [...prev, ...items]);
    setUploadResult(null);
    e.target.value = '';
  };

  // Peta siswa yang sudah memiliki foto depan / belakang di batch ini
  const assignedByStudent = useMemo(() => {
    const map = {};
    photos.forEach((p) => {
      if (!p.siswaId) return;
      if (!map[p.siswaId]) map[p.siswaId] = { depan: null, belakang: null };
      map[p.siswaId][p.sisi] = p;
    });
    return map;
  }, [photos]);

  // Tebak otomatis absen berikutnya yang belum punya foto depan
  const nextUnassignedStudent = useMemo(() => {
    return classStudents.find((s) => !assignedByStudent[s.id]?.depan) || null;
  }, [classStudents, assignedByStudent]);

  const lastAssignedStudent = useMemo(() => {
    if (!lastAssignedSiswaId) return null;
    return classStudents.find((s) => s.id === lastAssignedSiswaId) || null;
  }, [classStudents, lastAssignedSiswaId]);

  const activePhoto = photos[activeIndex] || null;

  // Pasangkan foto aktif ke siswa + sisi ('depan' | 'belakang'), lalu otomatis maju ke foto berikutnya
  const assignActivePhoto = (siswaId, sisi) => {
    if (!activePhoto) return;
    setPhotos((prev) =>
      prev.map((p, idx) => {
        // Jika siswa & sisi yang sama sudah dipakai foto lain, lepaskan dulu foto lama agar 1:1 bersih
        if (idx !== activeIndex && p.siswaId === siswaId && p.sisi === sisi) {
          return { ...p, siswaId: null };
        }
        if (idx === activeIndex) {
          return { ...p, siswaId, sisi };
        }
        return p;
      })
    );
    setLastAssignedSiswaId(siswaId);
    if (activeIndex < photos.length - 1) {
      setActiveIndex(activeIndex + 1);
    }
  };

  const unassignActivePhoto = () => {
    if (!activePhoto) return;
    setPhotos((prev) => prev.map((p, idx) => (idx === activeIndex ? { ...p, siswaId: null } : p)));
  };

  const filteredStudents = useMemo(() => {
    const t = searchStudent.toLowerCase().trim();
    if (!t) return classStudents;
    return classStudents.filter(
      (s) => (s.NAMA || '').toLowerCase().includes(t) || String(s['No Absen'] || '') === t
    );
  }, [classStudents, searchStudent]);

  const totalAssignedPhotos = useMemo(() => photos.filter((p) => p.siswaId).length, [photos]);

  // Proses upload terstruktur ke Cloudinary (sas_2026/kelas/7.X/ljk_depan_nama.jpg) & simpan ke Supabase (0 Token AI)
  const handleBatchUploadAndSave = async () => {
    const studentIdsToSave = Object.keys(assignedByStudent).map(Number);
    if (studentIdsToSave.length === 0) {
      alert('Belum ada foto yang dipasangkan ke siswa!');
      return;
    }

    setIsUploading(true);
    setUploadResult(null);

    const totalTasks = photos.filter((p) => p.siswaId).length;
    let completedCount = 0;
    const errors = [];

    try {
      // Ambil data existing sas_2026 kelas ini agar tidak menimpa PG/Esai jika siswa sudah pernah ada datanya
      const { data: existingRows } = await supabase
        .from('sas_2026')
        .select('*')
        .in('siswa_id', studentIdsToSave)
        .eq('mata_pelajaran', mapel);

      const existingMap = {};
      (existingRows || []).forEach((r) => {
        existingMap[r.siswa_id] = r;
      });

      // Proses per 3 siswa paralel agar cepat namun tetap stabil
      const chunkSize = 3;
      for (let i = 0; i < studentIdsToSave.length; i += chunkSize) {
        const chunkIds = studentIdsToSave.slice(i, i + chunkSize);

        await Promise.all(
          chunkIds.map(async (siswaId) => {
            const siswa = classStudents.find((s) => s.id === siswaId);
            if (!siswa) return;

            const pair = assignedByStudent[siswaId];
            let depanUrl = existingMap[siswaId]?.file_id_drive || existingMap[siswaId]?.parameter_kalibrasi?.foto_depan_url || null;
            let belakangUrl = existingMap[siswaId]?.parameter_kalibrasi?.foto_belakang_url || null;

            try {
              if (pair.depan) {
                setUploadProgress({
                  current: completedCount + 1,
                  total: totalTasks,
                  text: `Mengunggah ljk_depan (${siswa.NAMA})...`
                });
                const resDepan = await uploadSasLjkStructured({
                  fileOrUrl: pair.depan.file,
                  kelas: siswa.Kelas || selectedKelas,
                  namaSiswa: siswa.NAMA,
                  sisi: 'depan'
                });
                depanUrl = resDepan.url;
                completedCount++;
                setUploadProgress((prev) => ({ ...prev, current: completedCount }));
              }

              if (pair.belakang) {
                setUploadProgress({
                  current: completedCount + 1,
                  total: totalTasks,
                  text: `Mengunggah ljk_belakang (${siswa.NAMA})...`
                });
                const resBelakang = await uploadSasLjkStructured({
                  fileOrUrl: pair.belakang.file,
                  kelas: siswa.Kelas || selectedKelas,
                  namaSiswa: siswa.NAMA,
                  sisi: 'belakang'
                });
                belakangUrl = resBelakang.url;
                completedCount++;
                setUploadProgress((prev) => ({ ...prev, current: completedCount }));
              }

              const existing = existingMap[siswaId];
              const prevKal = existing?.parameter_kalibrasi || {};
              const alreadyGraded =
                existing?.status_penilaian === 'sudah_dinilai' ||
                prevKal.status_penilaian === 'sudah_dinilai' ||
                Number(existing?.total_benar_pg) > 0 ||
                Number(existing?.total_skor_essay) > 0;

              const statusPenilaian = alreadyGraded ? 'sudah_dinilai' : 'foto_tersimpan';

              const nextKalibrasi = {
                ...prevKal,
                foto_depan_url: depanUrl,
                foto_belakang_url: belakangUrl,
                status_penilaian: statusPenilaian
              };

              const payload = {
                siswa_id: siswaId,
                mata_pelajaran: mapel,
                file_id_drive: depanUrl,
                parameter_kalibrasi: nextKalibrasi,
                status_penilaian: statusPenilaian
              };

              let { error } = await supabase
                .from('sas_2026')
                .upsert(payload, { onConflict: 'siswa_id, mata_pelajaran' });

              if (error && error.message && (error.message.includes('schema cache') || error.message.includes('column'))) {
                const fallbackRes = await supabase
                  .from('sas_2026')
                  .upsert(
                    {
                      siswa_id: siswaId,
                      mata_pelajaran: mapel,
                      file_id_drive: depanUrl,
                      parameter_kalibrasi: nextKalibrasi
                    },
                    { onConflict: 'siswa_id, mata_pelajaran' }
                  );
                error = fallbackRes.error;
              }

              if (error) throw error;
            } catch (err) {
              errors.push(`${siswa.NAMA}: ${err.message}`);
            }
          })
        );
      }

      window.dispatchEvent(new CustomEvent('sas-nilai-updated'));
      setUploadResult({
        successCount: studentIdsToSave.length - errors.length,
        errors
      });
    } finally {
      setIsUploading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-[99999]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-6xl w-full h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="bg-slate-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-2xl">
              <Images size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black uppercase tracking-wider">
                Upload Batch & Pilah Foto LJK 1 Kelas (0 Token AI)
              </h3>
              <p className="text-[11px] text-slate-300">
                Folder Cloudinary: <code className="text-amber-300">sas_2026/kelas/{selectedKelas}/ljk_depan_namasiswa.jpg</code>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Pilih Kelas */}
            <select
              value={selectedKelas}
              onChange={(e) => {
                setSelectedKelas(e.target.value);
                setLastAssignedSiswaId(null);
              }}
              className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-amber-400 outline-none"
            >
              {KELAS_7_LIST.map((k) => (
                <option key={k} value={k}>Kelas {k}</option>
              ))}
            </select>

            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black transition-colors">
              <UploadCloud size={15} />
              <span>Pilih Banyak Foto</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleSelectBatchFiles}
              />
            </label>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body Utama Split View */}
        {photos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
            <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <Images size={36} />
            </div>
            <h4 className="text-base font-black text-slate-800 mb-1">
              Belum Ada Foto Dipilih untuk Kelas {selectedKelas}
            </h4>
            <p className="text-xs text-slate-500 max-w-md mb-5">
              Pilih seluruh foto hasil pindaian <strong>CamScanner</strong> (30–45 file sekaligus). Foto akan diurutkan otomatis sehingga Anda bisa memilahnya ke absen siswa hanya dengan 1 klik per foto.
            </p>
            <label className="cursor-pointer inline-flex items-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white rounded-2xl text-xs font-black uppercase tracking-wider shadow-xl transition-all">
              <UploadCloud size={18} />
              <span>Pilih Foto LJK 1 Kelas Sekarang</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleSelectBatchFiles}
              />
            </label>
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            {/* KIRI: PREVIEW FOTO AKTIF & STRIP THUMBNAIL */}
            <div className="lg:col-span-6 bg-slate-950 flex flex-col overflow-hidden border-r border-slate-800">
              <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs text-white shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-black rounded-md">
                    Foto {activeIndex + 1} / {photos.length}
                  </span>
                  <span className="truncate text-slate-300 font-mono text-[11px]">{activePhoto?.name}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded-lg text-white"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= photos.length - 1}
                    onClick={() => setActiveIndex((i) => Math.min(photos.length - 1, i + 1))}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded-lg text-white"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Gambar Utama */}
              <div className="flex-1 overflow-auto p-3 flex items-center justify-center relative">
                {activePhoto && (
                  <img
                    src={activePhoto.previewUrl}
                    alt={activePhoto.name}
                    className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                  />
                )}
                {activePhoto?.siswaId && (
                  <div className="absolute top-5 left-5 px-3 py-1.5 bg-emerald-600/95 text-white rounded-xl text-xs font-black shadow-lg flex items-center gap-2">
                    <CheckCircle2 size={14} />
                    <span>
                      {classStudents.find((s) => s.id === activePhoto.siswaId)?.NAMA} ({activePhoto.sisi.toUpperCase()})
                    </span>
                    <button
                      type="button"
                      onClick={unassignActivePhoto}
                      className="ml-1 px-1.5 py-0.5 bg-black/30 hover:bg-black/50 rounded text-[10px]"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </div>

              {/* Thumbnail Queue Strip */}
              <div className="p-2.5 bg-slate-900 border-t border-slate-800 flex gap-2 overflow-x-auto shrink-0">
                {photos.map((p, idx) => {
                  const isCurr = idx === activeIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`relative w-12 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        isCurr
                          ? 'border-amber-400 scale-105'
                          : p.siswaId
                            ? 'border-emerald-500 opacity-90'
                            : 'border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={p.previewUrl} alt="" className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[9px] font-black text-white text-center py-0.5">
                        {p.siswaId ? (p.sisi === 'belakang' ? 'BLK' : '✓') : idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* KANAN: PANEL PEMILAH 1-KLIK & DAFTAR SISWA */}
            <div className="lg:col-span-6 flex flex-col overflow-hidden bg-slate-50">
              {/* Tombol Kilat 1-Klik */}
              <div className="p-4 bg-white border-b border-slate-200 space-y-2.5 shrink-0">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles size={12} className="text-amber-500" />
                  Pemasangan Cepat 1-Klik untuk Foto #{activeIndex + 1}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {nextUnassignedStudent && (
                    <button
                      type="button"
                      onClick={() => assignActivePhoto(nextUnassignedStudent.id, 'depan')}
                      className="p-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-2xl text-left transition-colors shadow-sm"
                    >
                      <span className="text-[10px] font-black uppercase block opacity-80">
                        ➡️ Tetapkan DEPAN ke Absen Berikutnya:
                      </span>
                      <span className="text-xs font-black flex items-center justify-between mt-0.5">
                        <span className="truncate">
                          #{nextUnassignedStudent['No Absen']} {nextUnassignedStudent.NAMA}
                        </span>
                        <ArrowRight size={14} className="shrink-0 ml-1" />
                      </span>
                    </button>
                  )}

                  {lastAssignedStudent && (
                    <button
                      type="button"
                      onClick={() => assignActivePhoto(lastAssignedStudent.id, 'belakang')}
                      className="p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-left transition-colors shadow-sm"
                    >
                      <span className="text-[10px] font-bold uppercase block text-amber-400">
                        🔄 Halaman BELAKANG Siswa Terakhir:
                      </span>
                      <span className="text-xs font-black flex items-center justify-between mt-0.5">
                        <span className="truncate">
                          #{lastAssignedStudent['No Absen']} {lastAssignedStudent.NAMA}
                        </span>
                        <Layers size={14} className="shrink-0 ml-1 text-amber-400" />
                      </span>
                    </button>
                  )}
                </div>

                {/* Pencarian Manual Nama / No Absen */}
                <div className="relative pt-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 mt-0.5" />
                  <input
                    type="text"
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    placeholder={`Cari siswa Kelas ${selectedKelas} (nama / no absen)...`}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Daftar Siswa Kelas Terpilih */}
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {loadingStudents ? (
                  <div className="py-10 text-center text-xs font-bold text-slate-400">
                    Memuat daftar siswa Kelas {selectedKelas}...
                  </div>
                ) : (
                  filteredStudents.map((s) => {
                    const pair = assignedByStudent[s.id] || {};
                    const hasDepan = Boolean(pair.depan);
                    const hasBelakang = Boolean(pair.belakang);

                    return (
                      <div
                        key={s.id}
                        className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 transition-colors ${
                          hasDepan
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : 'bg-white border-slate-200/80 hover:border-amber-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                            {s['No Absen'] || '-'}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-slate-800 truncate">{s.NAMA}</p>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold">
                              {hasDepan && <span className="text-emerald-700">✓ Depan</span>}
                              {hasBelakang && <span className="text-indigo-700">✓ Belakang</span>}
                              {!hasDepan && !hasBelakang && <span className="text-slate-400">Belum ada foto</span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => assignActivePhoto(s.id, 'depan')}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-colors ${
                              hasDepan
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-100 hover:bg-amber-500 hover:text-slate-950 text-amber-900'
                            }`}
                          >
                            Depan
                          </button>
                          <button
                            type="button"
                            onClick={() => assignActivePhoto(s.id, 'belakang')}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-colors ${
                              hasBelakang
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-200 hover:bg-slate-900 hover:text-white text-slate-700'
                            }`}
                          >
                            Belakang
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer Hasil / Progress Upload Batch */}
              <div className="p-4 bg-white border-t border-slate-200 space-y-2.5 shrink-0">
                {uploadResult && (
                  <div className={`p-3 rounded-2xl text-xs border ${
                    uploadResult.errors.length === 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}>
                    <p className="font-black flex items-center gap-1.5">
                      {uploadResult.errors.length === 0 ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                      {uploadResult.successCount} siswa berhasil diarsipkan ke Cloudinary & Status Kelas!
                    </p>
                    {uploadResult.errors.length > 0 && (
                      <p className="text-[11px] mt-1 text-rose-700">Gagal: {uploadResult.errors.join(', ')}</p>
                    )}
                  </div>
                )}

                {isUploading && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Loader2 size={13} className="animate-spin text-amber-500" />
                        {uploadProgress.text}
                      </span>
                      <span>{uploadProgress.current} / {uploadProgress.total}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${uploadProgress.total ? (uploadProgress.current / uploadProgress.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => {
                      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
                      setPhotos([]);
                      setActiveIndex(0);
                      setLastAssignedSiswaId(null);
                      setUploadResult(null);
                    }}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <RotateCcw size={14} /> Bersihkan
                  </button>

                  <button
                    type="button"
                    disabled={isUploading || totalAssignedPhotos === 0}
                    onClick={handleBatchUploadAndSave}
                    className="flex-1 py-3 px-4 bg-slate-950 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Mengunggah Batch ke Cloudinary...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={16} />
                        <span>Simpan {totalAssignedPhotos} Foto ke Cloudinary & Status Kelas</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
