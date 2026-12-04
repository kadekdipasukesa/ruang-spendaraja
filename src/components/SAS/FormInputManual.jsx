// src/components/SAS/FormInputManual.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useInputNilai } from '../../hooks/SAS/useInputNilai';
import PreviewModal from './PreviewModal';
import GridLjkOverlay from './GridLjkOverlay';
import EssayGradingSection from './EssayGradingSection';
import BatchUploadPemilahModal from './BatchUploadPemilahModal';
import BobotModal from './BobotModal';
import AiProviderToggle from './AiProviderToggle';
import FloatingValidationDock from './FloatingValidationDock';
import {
  CheckCircle2, Search, GraduationCap, Code2, Sparkles, Camera,
  Loader2, RotateCcw, X, Award, FlipHorizontal, UploadCloud,
  Eye, EyeOff, Images, Cloud, MessageSquareText
} from 'lucide-react';
import { analyzeLJKWithGemini, gradeEssayWithGemini } from '../../lib/geminiService';
import { uploadSasLjkStructured } from '../../utils/sasCloudinaryUpload';

export default function FormInputManual() {
  const {
    searchQuery, setSearchQuery, suggestions, selectedSiswa, mapel,
    jawabanPG, setJawabanPG, jawabanEssay, setJawabanEssay,
    skorEssay, setSkorEssay, bobotEssay, setBobotEssay,
    formulaMode, setFormulaMode,
    catatanEssay, setCatatanEssay,
    catatanGuru, setCatatanGuru,
    loadedRecordPhotos,
    koreksiTerdeteksi, setKoreksiTerdeteksi,
    isValidated, classQueue, loadStudentForGrading,
    selectSiswa, resetFormLjk, autoMatchSiswa, hitungPG, simpanKeSupabase, loading, kunciPG
  } = useInputNilai();

  const [showPreview, setShowPreview] = useState(false);
  const [fastJsonInput, setFastJsonInput] = useState('');
  const [showFastInput, setShowFastInput] = useState(false);
  const [showBobotModal, setShowBobotModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showEvaluasi, setShowEvaluasi] = useState(true);

  // State Foto LJK Depan & Cloudinary
  const [ljkImageUrl, setLJKImageUrl] = useState(null);
  const [rawFileDepan, setRawFileDepan] = useState(null);
  const [fileIdDrive, setFileIdDrive] = useState(null);
  const [isUploadingDepan, setIsUploadingDepan] = useState(false);
  const [isAiLoadingPg, setIsAiLoadingPg] = useState(false);

  // State Foto LJK Belakang (Esai Lanjutan)
  const [fotoLjkBelakangUrl, setFotoLjkBelakangUrl] = useState(null);
  const [rawFileBelakang, setRawFileBelakang] = useState(null);
  const [fileIdDriveBelakang, setFileIdDriveBelakang] = useState(null);
  const [isUploadingBelakang, setIsUploadingBelakang] = useState(false);
  const [isAiLoadingBelakang, setIsAiLoadingBelakang] = useState(false);

  // State AI Esai Terpisah & Provider
  const [isAiLoadingEssay, setIsAiLoadingEssay] = useState(false);
  const [aiProvider, setAiProvider] = useState(() => {
    try {
      return localStorage.getItem('sas_ai_provider') || 'free';
    } catch {
      return 'free';
    }
  });
  const [lastAiMeta, setLastAiMeta] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const gridSectionRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem('sas_ai_provider', aiProvider);
    } catch {
      // Abaikan jika storage diblokir
    }
  }, [aiProvider]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (text, type = 'success') => {
    setToastMessage({ text, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3500);
  };

  // Modal Kamera & Lightbox
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraTarget, setCameraTarget] = useState('depan'); // 'depan' | 'belakang'
  const [facingMode, setFacingMode] = useState('environment');
  const [activeLightboxImage, setActiveLightboxImage] = useState(null);

  // State Kalibrasi Grid (3 Kolom)
  const [gridDimensions, setGridDimensions] = useState({ width: 89.8, height: 55.2, top: 18.4, left: 5.1 });
  const [columnGap, setColumnGap] = useState(8);
  const [opacity, setOpacity] = useState(40);
  const [aiTabelKoordinat, setAiTabelKoordinat] = useState(null);

  // Video Ref untuk WebRTC Camera
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const hasilPG = hitungPG();

  const handlePGChange = (no, val) => {
    setJawabanPG((prev) => ({ ...prev, [no]: val }));
  };

  // Sinkronisasi foto saat guru memilih siswa dari tabel StatusPenilaianKelas
  useEffect(() => {
    if (!loadedRecordPhotos) return;
    setLJKImageUrl(loadedRecordPhotos.depanUrl || null);
    setFileIdDrive(loadedRecordPhotos.depanUrl || null);
    setRawFileDepan(null);

    setFotoLjkBelakangUrl(loadedRecordPhotos.belakangUrl || null);
    setFileIdDriveBelakang(loadedRecordPhotos.belakangUrl || null);
    setRawFileBelakang(null);

    const kal = loadedRecordPhotos.kalibrasi;
    if (kal && kal.width && kal.height) {
      setGridDimensions({
        width: kal.width,
        height: kal.height,
        top: kal.top ?? 18.4,
        left: kal.left ?? 5.1
      });
      if (kal.columnGap !== undefined) setColumnGap(kal.columnGap);
      if (kal.opacity !== undefined) setOpacity(kal.opacity);
    }
  }, [loadedRecordPhotos]);

  // Jika foto lokal dipilih lebih dulu lalu siswa dipilih belakangan, unggah otomatis terstruktur ke Cloudinary
  useEffect(() => {
    if (!selectedSiswa) return;

    if (rawFileDepan && !fileIdDrive && !isUploadingDepan) {
      setIsUploadingDepan(true);
      uploadSasLjkStructured({
        fileOrUrl: rawFileDepan,
        kelas: selectedSiswa.Kelas,
        namaSiswa: selectedSiswa.NAMA,
        sisi: 'depan'
      })
        .then((res) => {
          setFileIdDrive(res.url);
        })
        .catch((err) => console.warn('Upload terstruktur depan gagal:', err))
        .finally(() => setIsUploadingDepan(false));
    }

    if (rawFileBelakang && !fileIdDriveBelakang && !isUploadingBelakang) {
      setIsUploadingBelakang(true);
      uploadSasLjkStructured({
        fileOrUrl: rawFileBelakang,
        kelas: selectedSiswa.Kelas,
        namaSiswa: selectedSiswa.NAMA,
        sisi: 'belakang'
      })
        .then((res) => {
          setFileIdDriveBelakang(res.url);
        })
        .catch((err) => console.warn('Upload terstruktur belakang gagal:', err))
        .finally(() => setIsUploadingBelakang(false));
    }
  }, [selectedSiswa, rawFileDepan, fileIdDrive, isUploadingDepan, rawFileBelakang, fileIdDriveBelakang, isUploadingBelakang]);

  // --- FUNGSI RESET MANUAL FORM ---
  const handleManualReset = () => {
    if (window.confirm('Apakah Anda yakin ingin mengosongkan seluruh formulir ini untuk memeriksa siswa baru?')) {
      resetFormLjk();
      setLJKImageUrl(null);
      setRawFileDepan(null);
      setFotoLjkBelakangUrl(null);
      setRawFileBelakang(null);
      setFileIdDrive(null);
      setFileIdDriveBelakang(null);
      setAiTabelKoordinat(null);
    }
  };

  // --- KAMERA LIVE WEBRTC ---
  const openCameraFor = (target = 'depan') => {
    setCameraTarget(target);
    setShowCameraModal(true);
  };

  const startCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Gagal akses kamera WebRTC:', err);
      alert('Tidak dapat mengakses kamera langsung. Silakan gunakan tombol upload file biasa.');
      setShowCameraModal(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setShowCameraModal(false);
  };

  const switchCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  useEffect(() => {
    if (showCameraModal) {
      startCamera();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showCameraModal, facingMode]);

  const capturePhotoFromWebcam = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        stopCamera();
        if (cameraTarget === 'belakang') {
          processLjkBelakangFile(blob);
        } else {
          processLjkFile(blob);
        }
      }
    }, 'image/jpeg', 0.9);
  };

  // --- UPLOAD FOTO DEPAN SAJA (0 TOKEN AI!) ---
  const processLjkFile = async (file) => {
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setLJKImageUrl(localUrl);
    setRawFileDepan(file);
    setFileIdDrive(null);

    if (selectedSiswa) {
      setIsUploadingDepan(true);
      uploadSasLjkStructured({
        fileOrUrl: file,
        kelas: selectedSiswa.Kelas,
        namaSiswa: selectedSiswa.NAMA,
        sisi: 'depan'
      })
        .then((res) => {
          setFileIdDrive(res.url);
        })
        .catch((err) => console.warn('Upload Cloudinary depan gagal:', err))
        .finally(() => setIsUploadingDepan(false));
    }
  };

  // --- UPLOAD FOTO BELAKANG SAJA (0 TOKEN AI!) ---
  const processLjkBelakangFile = async (file) => {
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setFotoLjkBelakangUrl(localUrl);
    setRawFileBelakang(file);
    setFileIdDriveBelakang(null);

    if (selectedSiswa) {
      setIsUploadingBelakang(true);
      uploadSasLjkStructured({
        fileOrUrl: file,
        kelas: selectedSiswa.Kelas,
        namaSiswa: selectedSiswa.NAMA,
        sisi: 'belakang'
      })
        .then((res) => {
          setFileIdDriveBelakang(res.url);
        })
        .catch((err) => console.warn('Upload Cloudinary belakang gagal:', err))
        .finally(() => setIsUploadingBelakang(false));
    }
  };

  // Helper menyusun catatan_guru dari hasil AI (tanpa duplikasi di 3 tombol AI)
  const syncCatatanGuruFromAi = (aiData, prevSkor = skorEssay, prevCatatan = catatanEssay) => {
    if (aiData?.catatan_guru) {
      setCatatanGuru(aiData.catatan_guru);
      return;
    }
    if (aiData?.catatan_essay && typeof aiData.catatan_essay === 'object') {
      const nextCatatan = { ...prevCatatan, ...aiData.catatan_essay };
      const nextSkor = { ...prevSkor, ...(aiData.rekomendasi_skor_essay || {}) };
      const lines = [];
      for (let i = 1; i <= 5; i++) {
        const ns = String(i);
        if (nextCatatan[ns]?.trim()) {
          lines.push(`[Soal ${i}] ${nextCatatan[ns].trim()} (Skor: ${nextSkor[ns] || 0}/${bobotEssay[ns] || 10})`);
        }
      }
      if (lines.length > 0) setCatatanGuru(lines.join('\n'));
    }
  };

  // --- TOMBOL AI 1 (ON-DEMAND HALAMAN 1): BACA PG + ESAI HALAMAN 1 SEKALIGUS (1 API CALL) ---
  const handleGeneratePgAI = async () => {
    const source = rawFileDepan || ljkImageUrl;
    if (!source) {
      alert('Silakan unggah foto LJK depan atau pilih siswa yang fotonya sudah tersedia terlebih dahulu.');
      return;
    }

    setIsAiLoadingPg(true);
    try {
      const aiData = await analyzeLJKWithGemini(source, 'lengkap', null, aiProvider);
      if (aiData._meta) setLastAiMeta(aiData._meta);

      if (aiData.tabel_koordinat) {
        setAiTabelKoordinat(aiData.tabel_koordinat);
      }

      if (aiData.identitas && !selectedSiswa) {
        const matched = await autoMatchSiswa(aiData.identitas);
        if (matched) selectSiswa(matched);
      }

      if (aiData.jawaban_pilihan_ganda) {
        setJawabanPG((prev) => ({ ...prev, ...aiData.jawaban_pilihan_ganda }));
      }

      if (aiData.jawaban_essay) {
        setJawabanEssay((prev) => {
          const merged = { ...prev };
          Object.keys(aiData.jawaban_essay).forEach((no) => {
            const depanText = (aiData.jawaban_essay[no] || '').trim();
            if (depanText) {
              merged[no] = merged[no]?.trim() && merged[no].includes('[Lanjutan di Lembar Belakang]')
                ? `${depanText}\n\n${merged[no].slice(merged[no].indexOf('[Lanjutan di Lembar Belakang]'))}`
                : depanText;
            }
          });
          return merged;
        });
      }

      if (aiData.rekomendasi_skor_essay) {
        setSkorEssay((prev) => ({ ...prev, ...aiData.rekomendasi_skor_essay }));
      }

      if (aiData.catatan_essay && typeof aiData.catatan_essay === 'object') {
        setCatatanEssay((prev) => ({ ...prev, ...aiData.catatan_essay }));
      }

      syncCatatanGuruFromAi(aiData);

      if (aiData.koreksi_terdeteksi && Array.isArray(aiData.koreksi_terdeteksi)) {
        setKoreksiTerdeteksi(aiData.koreksi_terdeteksi);
      }
    } catch (err) {
      console.error('Gagal scan halaman 1 AI:', err);
      alert('❌ Gagal membaca halaman 1 LJK: ' + (err.message || 'Terjadi kesalahan'));
    } finally {
      setIsAiLoadingPg(false);
    }
  };

  // --- TOMBOL AI 2 (ON-DEMAND): BACA ESAI HALAMAN BELAKANG ---
  const handleScanBelakangAI = async () => {
    const source = rawFileBelakang || fotoLjkBelakangUrl;
    if (!source) return;

    setIsAiLoadingBelakang(true);
    try {
      const aiData = await analyzeLJKWithGemini(source, 'esai_belakang', null, aiProvider);
      if (aiData._meta) setLastAiMeta(aiData._meta);

      if (aiData.jawaban_essay) {
        setJawabanEssay((prev) => {
          const updated = { ...prev };
          Object.keys(aiData.jawaban_essay).forEach((no) => {
            const newText = (aiData.jawaban_essay[no] || '').trim();
            if (newText) {
              if (updated[no] && updated[no].trim().length > 0 && !updated[no].includes(newText)) {
                updated[no] = `${updated[no].trim()}\n\n[Lanjutan di Lembar Belakang]:\n${newText}`;
              } else {
                updated[no] = newText;
              }
            }
          });
          return updated;
        });
      }

      if (aiData.rekomendasi_skor_essay) {
        setSkorEssay((prev) => {
          const updatedSkor = { ...prev };
          Object.keys(aiData.rekomendasi_skor_essay).forEach((no) => {
            const rec = Number(aiData.rekomendasi_skor_essay[no]);
            if (rec > 0) {
              updatedSkor[no] = Math.max(Number(updatedSkor[no] || 0), rec);
            }
          });
          return updatedSkor;
        });
      }

      if (aiData.catatan_essay && typeof aiData.catatan_essay === 'object') {
        setCatatanEssay((prev) => {
          const updatedCatatan = { ...prev };
          Object.keys(aiData.catatan_essay).forEach((no) => {
            if (aiData.catatan_essay[no]) {
              updatedCatatan[no] = aiData.catatan_essay[no];
            }
          });
          return updatedCatatan;
        });
      }

      syncCatatanGuruFromAi(aiData);
    } catch (err) {
      console.error('Gagal scan lembar belakang:', err);
      alert('❌ Gagal membaca esai lembar belakang: ' + (err.message || ''));
    } finally {
      setIsAiLoadingBelakang(false);
    }
  };

  // --- TOMBOL AI 3 (ON-DEMAND): GENERATE NILAI & CATATAN ESAI ---
  const handleGenerateEssayAI = async () => {
    const source = rawFileDepan || ljkImageUrl;
    setIsAiLoadingEssay(true);

    try {
      const aiData = await gradeEssayWithGemini({
        essayAnswers: jawabanEssay,
        imageSource: source,
        provider: aiProvider
      });
      if (aiData._meta) setLastAiMeta(aiData._meta);

      if (aiData.jawaban_essay) {
        setJawabanEssay((prev) => {
          const merged = { ...prev };
          Object.keys(aiData.jawaban_essay).forEach((no) => {
            if (!merged[no]?.trim() && aiData.jawaban_essay[no]) {
              merged[no] = aiData.jawaban_essay[no];
            }
          });
          return merged;
        });
      }

      if (aiData.rekomendasi_skor_essay) {
        setSkorEssay((prev) => ({ ...prev, ...aiData.rekomendasi_skor_essay }));
      }

      if (aiData.catatan_essay && typeof aiData.catatan_essay === 'object') {
        setCatatanEssay((prev) => ({ ...prev, ...aiData.catatan_essay }));
      }

      syncCatatanGuruFromAi(aiData);
    } catch (err) {
      console.error('Gagal menilai esai AI:', err);
      alert('❌ Gagal menilai esai dengan AI: ' + (err.message || ''));
    } finally {
      setIsAiLoadingEssay(false);
    }
  };

  // FUNGSI INPUT IMPOR CEPAT (PARSE JSON)
  const handleProcessFastInput = () => {
    try {
      const parsed = JSON.parse(fastJsonInput);
      if (parsed.jawaban_pilihan_ganda) {
        setJawabanPG((prev) => ({ ...prev, ...parsed.jawaban_pilihan_ganda }));
      }
      if (parsed.jawaban_essay) {
        setJawabanEssay((prev) => ({ ...prev, ...parsed.jawaban_essay }));
      }
      if (parsed.skor_essay) {
        setSkorEssay((prev) => ({ ...prev, ...parsed.skor_essay }));
      }
      alert('⚡ Data pilihan ganda & esai berhasil diimpor!');
      setShowFastInput(false);
      setFastJsonInput('');
    } catch {
      alert('❌ Format JSON salah! Pastikan tanda petik dan formatnya sesuai.');
    }
  };

  // Helper upload foto lokal tertunda ke Cloudinary sebelum simpan
  const uploadPendingPhotos = async () => {
    let finalDepanUrl = fileIdDrive;
    let finalBelakangUrl = fileIdDriveBelakang;

    if (selectedSiswa && rawFileDepan && !finalDepanUrl) {
      const resD = await uploadSasLjkStructured({
        fileOrUrl: rawFileDepan,
        kelas: selectedSiswa.Kelas,
        namaSiswa: selectedSiswa.NAMA,
        sisi: 'depan'
      });
      finalDepanUrl = resD.url;
      setFileIdDrive(finalDepanUrl);
    }
    if (selectedSiswa && rawFileBelakang && !finalBelakangUrl) {
      const resB = await uploadSasLjkStructured({
        fileOrUrl: rawFileBelakang,
        kelas: selectedSiswa.Kelas,
        namaSiswa: selectedSiswa.NAMA,
        sisi: 'belakang'
      });
      finalBelakangUrl = resB.url;
      setFileIdDriveBelakang(finalBelakangUrl);
    }

    return { finalDepanUrl, finalBelakangUrl };
  };

  // Navigasi cepat Prev / Next siswa pada antrean kelas aktif
  const handleStepStudent = (delta) => {
    if (!selectedSiswa || classQueue.length === 0) return;
    const currentIdx = classQueue.findIndex((q) => q.siswa?.id === selectedSiswa.id);
    const target = classQueue[currentIdx + delta];
    if (!target) return;

    setAiTabelKoordinat(null);
    loadStudentForGrading(target.siswa, target.sasRecord);
    if (gridSectionRef.current) {
      gridSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Validasi cepat dari Floating Dock (opsional langsung lanjut ke siswa berikutnya)
  const handleValidateStudent = async (advanceNext = false) => {
    if (!selectedSiswa) {
      alert('Silakan pilih siswa terlebih dahulu sebelum validasi!');
      return;
    }

    let finalDepanUrl = fileIdDrive;
    let finalBelakangUrl = fileIdDriveBelakang;
    try {
      const uploaded = await uploadPendingPhotos();
      finalDepanUrl = uploaded.finalDepanUrl;
      finalBelakangUrl = uploaded.finalBelakangUrl;
    } catch (err) {
      alert('❌ Gagal mengunggah arsip foto ke Cloudinary sebelum validasi: ' + err.message);
      return;
    }

    const validatedName = selectedSiswa.NAMA;
    const currentIdx = classQueue.findIndex((q) => q.siswa?.id === selectedSiswa.id);
    const res = await simpanKeSupabase(gridDimensions, columnGap, opacity, finalDepanUrl, finalBelakangUrl);
    if (!res.success) {
      alert(res.message);
      return;
    }

    if (advanceNext && currentIdx >= 0 && currentIdx < classQueue.length - 1) {
      const afterSlice = classQueue.slice(currentIdx + 1);
      const nextTarget = afterSlice.find((item) => !item.sasRecord?.validasi_nilai) || afterSlice[0];
      if (nextTarget) {
        setAiTabelKoordinat(null);
        loadStudentForGrading(nextTarget.siswa, nextTarget.sasRecord);
        showToast(`✓ ${validatedName} tervalidasi! Membuka ${nextTarget.siswa.NAMA}`);
        if (gridSectionRef.current) {
          gridSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
    }

    showToast(`✓ Nilai ${validatedName} berhasil divalidasi & disimpan!`);
  };

  // Simpan akhir (pastikan foto yang belum sempat terunggah ke Cloudinary diselesaikan dulu)
  const handleConfirmSave = async () => {
    let finalDepanUrl = fileIdDrive;
    let finalBelakangUrl = fileIdDriveBelakang;

    try {
      const uploaded = await uploadPendingPhotos();
      finalDepanUrl = uploaded.finalDepanUrl;
      finalBelakangUrl = uploaded.finalBelakangUrl;
    } catch (err) {
      alert('❌ Gagal mengunggah arsip foto ke Cloudinary sebelum simpan: ' + err.message);
      return;
    }

    const res = await simpanKeSupabase(gridDimensions, columnGap, opacity, finalDepanUrl, finalBelakangUrl);
    alert(res.message);
    if (res.success) {
      setShowPreview(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 border border-slate-200 shadow-xl max-w-5xl mx-auto text-slate-800">

      {/* HEADER RINGKASAN & ACTION BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-700 rounded-lg text-[11px] font-black uppercase tracking-wider mb-1.5">
            <Sparkles size={13} className="text-amber-500" /> SAS 2026 Smart Koreksi (Hemat Token AI)
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Pemeriksa Lembar Jawaban (LJK) Siswa
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Unggah foto tidak langsung memanggil AI — tekan tombol AI hanya saat diperlukan.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <AiProviderToggle provider={aiProvider} setProvider={setAiProvider} />
            {lastAiMeta && (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                Terakhir: {lastAiMeta.usedKeyLabel || lastAiMeta.usedProvider} ({lastAiMeta.usedModel})
              </span>
            )}
          </div>
        </div>

        {/* TOMBOL AKSI CEPAT */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tombol Upload Batch 1 Kelas (CamScanner) */}
          <button
            type="button"
            onClick={() => setShowBatchModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-sky-600/20 transition-all"
          >
            <Images size={15} />
            Upload Batch 1 Kelas
          </button>

          {/* Tombol Kamera LJK Depan */}
          <button
            type="button"
            onClick={() => openCameraFor('depan')}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-amber-500/20 transition-all"
          >
            <Camera size={15} />
            Kamera Depan
          </button>

          {/* Tombol Upload File LJK Depan (Tanpa Auto-AI) */}
          <label className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all shadow-md shadow-slate-900/10">
            <UploadCloud size={15} />
            Upload LJK Depan
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) processLjkFile(file);
                e.target.value = '';
              }}
            />
          </label>

          {/* Tombol Reset Manual Form */}
          <button
            type="button"
            onClick={handleManualReset}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 rounded-xl font-black text-xs uppercase transition-colors"
            title="Kosongkan seluruh data form untuk memeriksa siswa baru"
          >
            <RotateCcw size={14} /> Reset
          </button>

          {/* Tombol Toggle Input JSON */}
          <button
            type="button"
            onClick={() => setShowFastInput(!showFastInput)}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
            title="Impor / Ekspor JSON"
          >
            <Code2 size={16} />
          </button>
        </div>
      </div>

      {/* STATUS UPLOAD CLOUDINARY TERSTRUKTUR */}
      {(isUploadingDepan || isUploadingBelakang) && (
        <div className="mb-4 p-3 bg-sky-50 border border-sky-200 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-sky-900">
          <Loader2 size={16} className="animate-spin text-sky-600" />
          <span>
            Mengunggah arsip ke folder terstruktur Cloudinary (<code className="text-sky-700">sas_2026/kelas/{selectedSiswa?.Kelas || '...'}</code>)...
          </span>
        </div>
      )}

      {/* PANEL INPUT CEPAT JSON */}
      {showFastInput && (
        <div className="mb-6 p-6 bg-slate-950 text-slate-200 rounded-3xl border border-slate-800 shadow-2xl animate-in slide-in-from-top-3">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Code2 size={15} /> Impor Data JSON Instan
            </h4>
            <button onClick={() => setShowFastInput(false)} className="text-slate-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
          <textarea
            rows="4"
            className="w-full bg-slate-900 p-3 font-mono text-xs rounded-xl border border-slate-800 text-emerald-400 outline-none focus:border-amber-500"
            placeholder={`{\n  "jawaban_pilihan_ganda": { "1": "A", "2": "C" },\n  "jawaban_essay": { "1": "Teks esai..." },\n  "skor_essay": { "1": 8 }\n}`}
            value={fastJsonInput}
            onChange={(e) => setFastJsonInput(e.target.value)}
          />
          <button
            type="button"
            onClick={handleProcessFastInput}
            className="mt-3 px-6 py-2.5 bg-amber-500 text-slate-950 font-black text-xs uppercase rounded-xl hover:bg-amber-400 transition-colors"
          >
            Eksekusi Impor JSON
          </button>
        </div>
      )}

      {/* PENCARIAN NAMA SISWA */}
      <div className="mb-6 relative">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <GraduationCap size={15} className="text-amber-500" />
            Identitas Siswa (Tidak Mereset Jawaban Jika Diganti)
          </label>
          {fileIdDrive && selectedSiswa && (
            <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
              <Cloud size={12} /> Arsip Depan: sas_2026/kelas/{selectedSiswa.Kelas}
            </span>
          )}
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            className="w-full bg-slate-50 pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200 font-bold text-sm outline-none focus:border-amber-500 focus:bg-white transition-all"
            placeholder="Ketik minimal 2 huruf nama siswa untuk mencari..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {suggestions.length > 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden divide-y divide-slate-100 z-30">
            {suggestions.map((siswa) => (
              <button
                key={siswa.id}
                type="button"
                onClick={() => selectSiswa(siswa)}
                className="w-full text-left px-5 py-3 hover:bg-amber-50 font-bold text-sm text-slate-700 flex justify-between items-center transition-colors"
              >
                <span>{siswa.NAMA}</span>
                <span className="text-xs bg-slate-100 text-slate-500 px-2.5 py-1 rounded-lg">
                  Kelas {siswa.Kelas} • Absen {siswa['No Absen']}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* BADGE SISWA TERPILIH & STATISTIK SKOR LIVE */}
      {toastMessage && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-black flex items-center justify-between animate-in fade-in">
          <span>{toastMessage.text}</span>
          <button type="button" onClick={() => setToastMessage(null)} className="text-emerald-700 hover:text-emerald-950">
            <X size={14} />
          </button>
        </div>
      )}

      <div ref={gridSectionRef} className="scroll-mt-24">
      {selectedSiswa && (
        <div className="mb-6 p-4 sm:p-5 bg-gradient-to-r from-amber-50/80 to-orange-50/60 border border-amber-200/80 rounded-2xl space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-500 text-slate-950 font-black rounded-2xl flex items-center justify-center text-lg shadow-md shadow-amber-500/20">
                {selectedSiswa.NAMA ? selectedSiswa.NAMA.charAt(0) : 'S'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-slate-900 text-white font-black px-2 py-0.5 rounded-md">
                    Kelas {selectedSiswa.Kelas}
                  </span>
                  <span className="text-xs text-slate-500 font-bold">
                    No. Absen {selectedSiswa['No Absen']}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  {selectedSiswa.NAMA}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-center shadow-sm">
                <span className="text-[9px] font-black text-slate-400 uppercase block">Benar PG (50)</span>
                <span className="text-base font-black text-slate-900">{hasilPG.benar}</span>
                <span className="text-[10px] text-slate-400 block font-bold">({hasilPG.kontribusiPG} pt)</span>
              </div>
              <div className="bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-center shadow-sm">
                <span className="text-[9px] font-black text-slate-400 uppercase block">Esai ({hasilPG.totalBobotEssay || 50})</span>
                <span className="text-base font-black text-slate-900">{hasilPG.totalSkorEssay}</span>
                <span className="text-[10px] text-amber-600 block font-bold">(+{hasilPG.kontribusiEssay} pt)</span>
              </div>
              <div
                onClick={() => setShowBobotModal(true)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl font-black text-center shadow-md shadow-amber-500/20 cursor-pointer transition-colors"
                title="Klik untuk mengubah skema bobot nilai"
              >
                <span className="text-[9px] uppercase tracking-wider block opacity-80">Nilai Akhir ({formulaMode.replace('_', ':')})</span>
                <span className="text-xl font-black">{hasilPG.nilai}</span>
              </div>
            </div>
          </div>

          {/* Tampilan & Edit Cepat Catatan Guru (langsung terlihat saat validasi cepat) */}
          <div className="pt-2.5 border-t border-amber-200/70 flex flex-col sm:flex-row sm:items-start gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-800 shrink-0 sm:pt-1.5">
              <MessageSquareText size={13} className="text-amber-600" /> Catatan Guru:
            </span>
            <textarea
              rows={catatanGuru && catatanGuru.includes('\n') ? 2 : 1}
              value={catatanGuru || ''}
              onChange={(e) => setCatatanGuru(e.target.value)}
              className="flex-1 w-full bg-white/90 px-3 py-1.5 text-xs font-medium rounded-xl border border-amber-200/80 outline-none focus:border-amber-500 text-slate-800 placeholder:text-slate-400 resize-y"
              placeholder="Belum ada catatan guru — ketik catatan langsung di sini saat edit/validasi..."
            />
          </div>
        </div>
      )}

      {/* SECTION 1: LEMBAR PILIHAN GANDA + TOMBOL AI PG ON-DEMAND DI SAMPING PENAMPIL */}
      </div>
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-500" />
              Bagian I. Pilihan Ganda (50 Butir • Grid Transparan)
            </h3>
            <p className="text-[11px] text-slate-400">
              Kotak pilihan transparan agar coretan asli terlihat jelas. Klik tombol AI di samping jika ingin deteksi otomatis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isAiLoadingPg || !ljkImageUrl}
              onClick={handleGeneratePgAI}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-40 text-slate-950 font-black text-xs rounded-xl shadow-md shadow-amber-500/20 transition-all"
              title="Baca sekaligus Identitas, 50 Pilihan Ganda, dan Esai di halaman 1 dalam 1x pindai AI"
            >
              {isAiLoadingPg ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>{isAiLoadingPg ? 'Memindai Halaman 1...' : 'Scan Halaman 1: PG + Esai (AI)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowEvaluasi(!showEvaluasi)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-colors ${
                showEvaluasi
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {showEvaluasi ? <Eye size={14} /> : <EyeOff size={14} />}
              {showEvaluasi ? 'Warna Kunci Aktif' : 'Warna Netral'}
            </button>
          </div>
        </div>

        {/* DOUBLE-LAYER TRANSPARENT OVERLAY DENGAN 3 KOLOM */}
        <GridLjkOverlay
          jawabanPG={jawabanPG}
          handlePGChange={handlePGChange}
          ljkImageUrl={ljkImageUrl}
          gridDimensions={gridDimensions}
          setGridDimensions={setGridDimensions}
          columnGap={columnGap}
          setColumnGap={setColumnGap}
          opacity={opacity}
          setOpacity={setOpacity}
          kunciPG={kunciPG}
          koreksiTerdeteksi={koreksiTerdeteksi}
          showEvaluasi={showEvaluasi}
          aiTabelKoordinat={aiTabelKoordinat}
        />
      </div>

      {/* SECTION 2: EVALUASI ESAI & LEMBAR BELAKANG (KOMPONEN TERPISAH) */}
      <EssayGradingSection
        bobotEssay={bobotEssay}
        jawabanEssay={jawabanEssay}
        setJawabanEssay={setJawabanEssay}
        skorEssay={skorEssay}
        setSkorEssay={setSkorEssay}
        catatanEssay={catatanEssay}
        setCatatanEssay={setCatatanEssay}
        catatanGuru={catatanGuru}
        setCatatanGuru={setCatatanGuru}
        fotoLjkBelakangUrl={fotoLjkBelakangUrl}
        isAiLoadingBelakang={isAiLoadingBelakang}
        isAiLoadingEssay={isAiLoadingEssay}
        onGenerateEssayAI={handleGenerateEssayAI}
        onOpenBobotModal={() => setShowBobotModal(true)}
        onOpenCameraBelakang={() => openCameraFor('belakang')}
        onSelectFileBelakang={(e) => {
          const file = e.target.files[0];
          if (file) processLjkBelakangFile(file);
          e.target.value = '';
        }}
        onScanBelakangAI={handleScanBelakangAI}
        onRemoveBelakang={() => {
          setFotoLjkBelakangUrl(null);
          setRawFileBelakang(null);
          setFileIdDriveBelakang(null);
        }}
        onZoomImage={(url) => setActiveLightboxImage(url)}
      />

      {/* TOMBOL AKSI SIMPAN NILAI */}
      <button
        type="button"
        onClick={() => {
          if (!selectedSiswa) {
            alert('Silakan pilih siswa terlebih dahulu sebelum menyimpan!');
            return;
          }
          setShowPreview(true);
        }}
        className="w-full bg-slate-950 hover:bg-amber-500 hover:text-slate-950 text-white font-black text-xs uppercase tracking-widest py-4.5 rounded-2xl transition-all shadow-xl shadow-slate-950/10 flex items-center justify-center gap-2"
      >
        <Award size={18} />
        Tinjau & Validasi Nilai Akhir (Skala 100)
      </button>

      {/* MODAL UPLOAD BATCH 1 KELAS (CAMSCANNER) */}
      {showBatchModal && (
        <BatchUploadPemilahModal
          mapel={mapel}
          onClose={() => setShowBatchModal(false)}
        />
      )}

      {/* MODAL KAMERA LIVE WEBRTC */}
      {showCameraModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 max-w-xl w-full p-6 text-white space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
                  {cameraTarget === 'belakang' ? 'Kamera Lembar Belakang (Esai)' : 'Kamera LJK (Halaman Depan)'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {cameraTarget === 'belakang' ? 'Arahkan ke tulisan esai di halaman belakang kertas' : 'Arahkan seluruh lembar kertas LJK ke dalam kotak panduan'}
                </p>
              </div>
              <button onClick={stopCamera} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="relative aspect-[3/4] bg-black rounded-2xl overflow-hidden border border-slate-700">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-4 border-2 border-dashed border-amber-400/80 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                <span className="text-[10px] font-bold text-amber-300 uppercase bg-slate-950/60 px-2 py-0.5 rounded self-start">
                  {cameraTarget === 'belakang' ? 'Halaman Belakang' : 'Header Identitas'}
                </span>
                <span className="text-[10px] font-bold text-amber-300 uppercase bg-slate-950/60 px-2 py-0.5 rounded self-end">
                  {cameraTarget === 'belakang' ? 'Tulisan Esai' : 'Esai Bawah'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={switchCamera}
                className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                title="Ganti Kamera"
              >
                <FlipHorizontal size={18} />
              </button>
              <button
                type="button"
                onClick={capturePhotoFromWebcam}
                className="flex-1 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
              >
                <Camera size={16} /> Ambil Foto {cameraTarget === 'belakang' ? 'Lembar Belakang' : 'LJK'}
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL ZOOM FOTO */}
      {activeLightboxImage && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="max-w-3xl w-full flex justify-between items-center text-white mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-amber-400">Pratinjau Resolusi Penuh</span>
            <button onClick={() => setActiveLightboxImage(null)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white">
              <X size={18} />
            </button>
          </div>
          <div className="max-w-3xl max-h-[85vh] w-full overflow-auto rounded-2xl border border-slate-800 bg-black flex items-center justify-center">
            <img src={activeLightboxImage} alt="Zoom LJK" className="w-full h-auto object-contain" />
          </div>
        </div>
      )}

      {/* MODAL SETTING BOBOT & SKEMA NILAI */}
      {showBobotModal && (
        <BobotModal
          formulaMode={formulaMode}
          setFormulaMode={setFormulaMode}
          bobotEssay={bobotEssay}
          setBobotEssay={setBobotEssay}
          hasilPG={hasilPG}
          onClose={() => setShowBobotModal(false)}
        />
      )}

      {/* MODAL PREVIEW AKHIR */}
      {showPreview && (
        <PreviewModal
          siswa={selectedSiswa}
          mapel={mapel}
          hasilPG={hasilPG}
          skorEssay={skorEssay}
          jawabanEssay={jawabanEssay}
          catatanEssay={catatanEssay}
          catatanGuru={catatanGuru}
          bobotEssay={bobotEssay}
          koreksiTerdeteksi={koreksiTerdeteksi}
          fileIdDrive={fileIdDrive}
          fileIdDriveBelakang={fileIdDriveBelakang}
          onClose={() => setShowPreview(false)}
          onConfirm={handleConfirmSave}
          loading={loading}
        />
      )}

      {/* FLOATING VALIDATION DOCK */}
      <FloatingValidationDock
        selectedSiswa={selectedSiswa}
        nilaiAkhir={hasilPG.nilai}
        isValidated={isValidated}
        isSaving={loading}
        hasFrontPhoto={Boolean(rawFileDepan || ljkImageUrl)}
        hasBackPhoto={Boolean(rawFileBelakang || fotoLjkBelakangUrl)}
        isAiLoadingPg={isAiLoadingPg}
        isAiLoadingBelakang={isAiLoadingBelakang}
        aiProvider={aiProvider}
        setAiProvider={setAiProvider}
        classQueue={classQueue}
        onScanHal1={handleGeneratePgAI}
        onScanHal2={handleScanBelakangAI}
        onOpenPreview={() => setShowPreview(true)}
        onValidateOnly={() => handleValidateStudent(false)}
        onValidateAndNext={() => handleValidateStudent(true)}
        onPrevStudent={() => handleStepStudent(-1)}
        onNextStudent={() => handleStepStudent(1)}
      />
    </div>
  );
}
