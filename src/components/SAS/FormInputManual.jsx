// src/components/SAS/FormInputManual.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useInputNilai } from '../../hooks/SAS/useInputNilai';
import PreviewModal from './PreviewModal';
import GridLjkOverlay from './GridLjkOverlay';
import { 
  User, CheckCircle2, ClipboardEdit, Search, GraduationCap, Code2, 
  Sparkles, Camera, Loader2, Image as ImageIcon, RotateCcw, Sliders, 
  Check, X, Award, Settings, FlipHorizontal, UploadCloud, 
  ExternalLink, Eye, EyeOff, BookOpen, Layers, Trash2, ZoomIn, RefreshCw
} from 'lucide-react';
import { analyzeLJKWithGemini } from '../../lib/geminiService';
import { uploadToCloudinary } from '../../utils/cloudinaryUpload';

// Panduan Soal & Kunci Jawaban Resmi Esai Informatika SAS Ganjil 2026/2027 (Standar Skala 0 - 10)
const RUBRIK_ESAI_INFO = {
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

export default function FormInputManual() {
  const {
    searchQuery, setSearchQuery, suggestions, selectedSiswa, setSelectedSiswa, mapel,
    jawabanPG, setJawabanPG, jawabanEssay, setJawabanEssay,
    skorEssay, setSkorEssay, bobotEssay, setBobotEssay,
    formulaMode, setFormulaMode,
    catatanEssay, setCatatanEssay,
    catatanGuru, setCatatanGuru,
    koreksiTerdeteksi, setKoreksiTerdeteksi,
    selectSiswa, resetFormLjk, autoMatchSiswa, hitungPG, simpanKeSupabase, loading, kunciPG
  } = useInputNilai();

  const [showPreview, setShowPreview] = useState(false);
  const [fastJsonInput, setFastJsonInput] = useState('');
  const [showFastInput, setShowFastInput] = useState(false);
  const [showBobotModal, setShowBobotModal] = useState(false);
  const [showEvaluasi, setShowEvaluasi] = useState(true); // default tampilkan warna benar/salah

  // State Scanner Lembar Depan & Cloudinary
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [scanStepText, setScanStepText] = useState('');
  const [ljkImageUrl, setLJKImageUrl] = useState(null);
  const [fileIdDrive, setFileIdDrive] = useState(null); // URL Cloudinary lembar depan

  // State Scanner Lembar Belakang (Esai Lanjutan)
  const [fotoLjkBelakangUrl, setFotoLjkBelakangUrl] = useState(null);
  const [fileIdDriveBelakang, setFileIdDriveBelakang] = useState(null); // URL Cloudinary lembar belakang
  const [isAiLoadingBelakang, setIsAiLoadingBelakang] = useState(false);
  const [rawFileBelakang, setRawFileBelakang] = useState(null);

  // Modal Kamera & Lightbox
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraTarget, setCameraTarget] = useState('depan'); // 'depan' | 'belakang'
  const [facingMode, setFacingMode] = useState('environment'); // kamera belakang default
  const [activeLightboxImage, setActiveLightboxImage] = useState(null); // URL gambar untuk zoom penuh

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
    setJawabanPG(prev => ({ ...prev, [no]: val }));
  };

  // --- FUNGSI RESET MANUAL FORM ---
  const handleManualReset = () => {
    if (window.confirm("Apakah Anda yakin ingin mengosongkan seluruh formulir ini untuk memeriksa siswa baru?")) {
      resetFormLjk();
      setLJKImageUrl(null);
      setFotoLjkBelakangUrl(null);
      setFileIdDrive(null);
      setFileIdDriveBelakang(null);
      setRawFileBelakang(null);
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
        streamRef.current.getTracks().forEach(track => track.stop());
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
      console.warn("Gagal akses kamera WebRTC:", err);
      alert("Tidak dapat mengakses kamera langsung. Silakan gunakan tombol upload file biasa.");
      setShowCameraModal(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCameraModal(false);
  };

  const switchCamera = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  useEffect(() => {
    if (showCameraModal) {
      startCamera();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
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

  // --- ALUR PROSES LEMBAR DEPAN (PILIHAN GANDA + ESAI DEPAN) ---
  const processLjkFile = async (file) => {
    if (!file) return;

    // 1. Tampilkan langsung di background layer overlay
    const localUrl = URL.createObjectURL(file);
    setLJKImageUrl(localUrl);

    setIsAiLoading(true);
    setScanStepText('1/2 AI Gemini sedang membaca 50 PG & Esai Depan...');

    try {
      // 2. Ekstraksi AI Gemini
      const aiData = await analyzeLJKWithGemini(file, 'lengkap');

      // Koordinat tabel AI jika terdeteksi
      if (aiData.tabel_koordinat) {
        setAiTabelKoordinat(aiData.tabel_koordinat);
      }

      // Auto-match siswa jika belum dipilih guru
      if (aiData.identitas && !selectedSiswa) {
        setScanStepText('2/2 Mencocokkan data siswa di master...');
        const matched = await autoMatchSiswa(aiData.identitas);
        if (matched) {
          selectSiswa(matched);
        }
      }

      // Isi jawaban PG 50 butir
      if (aiData.jawaban_pilihan_ganda) {
        setJawabanPG(prev => ({ ...prev, ...aiData.jawaban_pilihan_ganda }));
      }

      // Isi jawaban esai
      if (aiData.jawaban_essay) {
        setJawabanEssay(prev => ({ ...prev, ...aiData.jawaban_essay }));
      }

      // Isi rekomendasi skor esai (standar 0-10)
      if (aiData.rekomendasi_skor_essay) {
        setSkorEssay(prev => ({ ...prev, ...aiData.rekomendasi_skor_essay }));
      }

      // Isi catatan guru beremotikon per butir esai
      if (aiData.catatan_essay && typeof aiData.catatan_essay === 'object') {
        setCatatanEssay(prev => ({ ...prev, ...aiData.catatan_essay }));
      }
      if (aiData.catatan_guru) {
        setCatatanGuru(aiData.catatan_guru);
      }

      // Isi daftar koreksi/pembatalan
      if (aiData.koreksi_terdeteksi && Array.isArray(aiData.koreksi_terdeteksi)) {
        setKoreksiTerdeteksi(aiData.koreksi_terdeteksi);
      }

      // 3. Simpan arsip foto ke Cloudinary di background secara asinkron
      uploadToCloudinary(file, 'SAS_2026/LJK')
        .then((cloudUrl) => {
          if (cloudUrl) {
            console.log("☁️ [CLOUDINARY] Arsip LJK Depan tersimpan:", cloudUrl);
            setFileIdDrive(cloudUrl);
          }
        })
        .catch((err) => console.warn("Upload Cloudinary depan gagal:", err));

    } catch (err) {
      console.error("Gagal scan LJK depan:", err);
      alert("❌ Gagal membaca lembar jawaban: " + (err.message || 'Terjadi kesalahan'));
    } finally {
      setIsAiLoading(false);
      setScanStepText('');
    }
  };

  // --- ALUR PROSES LEMBAR BELAKANG (ESAI LANJUTAN) ---
  const processLjkBelakangFile = async (file) => {
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setFotoLjkBelakangUrl(localUrl);
    setRawFileBelakang(file);

    // Otomatis jalankan ekstraksi AI untuk esai di balik kertas
    scanEsaiLembarBelakang(file);

    // Unggah ke Cloudinary folder SAS_2026/LJK_BELAKANG
    uploadToCloudinary(file, 'SAS_2026/LJK_BELAKANG')
      .then((cloudUrl) => {
        if (cloudUrl) {
          console.log("☁️ [CLOUDINARY] Arsip LJK Belakang tersimpan:", cloudUrl);
          setFileIdDriveBelakang(cloudUrl);
        }
      })
      .catch((err) => console.warn("Upload Cloudinary belakang gagal:", err));
  };

  // Ekstraksi teks esai khusus dari foto lembar belakang
  const scanEsaiLembarBelakang = async (fileToScan = rawFileBelakang) => {
    if (!fileToScan) return;
    setIsAiLoadingBelakang(true);

    try {
      const aiData = await analyzeLJKWithGemini(fileToScan, 'esai_belakang');

      if (aiData.jawaban_essay) {
        setJawabanEssay(prev => {
          const updated = { ...prev };
          Object.keys(aiData.jawaban_essay).forEach(no => {
            const newText = (aiData.jawaban_essay[no] || '').trim();
            if (newText) {
              // Jika nomor esai sudah ada di lembar depan, gabungkan dengan jelas
              if (updated[no] && updated[no].trim().length > 0) {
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
        setSkorEssay(prev => {
          const updatedSkor = { ...prev };
          Object.keys(aiData.rekomendasi_skor_essay).forEach(no => {
            const rec = Number(aiData.rekomendasi_skor_essay[no]);
            if (rec > 0) {
              updatedSkor[no] = Math.max(Number(updatedSkor[no] || 0), rec);
            }
          });
          return updatedSkor;
        });
      }

      if (aiData.catatan_essay && typeof aiData.catatan_essay === 'object') {
        setCatatanEssay(prev => {
          const updatedCatatan = { ...prev };
          Object.keys(aiData.catatan_essay).forEach(no => {
            if (aiData.catatan_essay[no]) {
              updatedCatatan[no] = aiData.catatan_essay[no];
            }
          });
          return updatedCatatan;
        });
      }

    } catch (err) {
      console.error("Gagal scan lembar belakang:", err);
      alert("❌ Gagal membaca esai lembar belakang: " + (err.message || ''));
    } finally {
      setIsAiLoadingBelakang(false);
    }
  };

  // FUNGSI INPUT IMPOR CEPAT (PARSE JSON)
  const handleProcessFastInput = () => {
    try {
      const parsed = JSON.parse(fastJsonInput);
      if (parsed.jawaban_pilihan_ganda) {
        setJawabanPG(prev => ({ ...prev, ...parsed.jawaban_pilihan_ganda }));
      }
      if (parsed.jawaban_essay) {
        setJawabanEssay(prev => ({ ...prev, ...parsed.jawaban_essay }));
      }
      if (parsed.skor_essay) {
        setSkorEssay(prev => ({ ...prev, ...parsed.skor_essay }));
      }
      alert("⚡ Data pilihan ganda & esai berhasil diimpor!");
      setShowFastInput(false);
      setFastJsonInput('');
    } catch {
      alert("❌ Format JSON salah! Pastikan tanda petik dan formatnya sesuai.");
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 border border-slate-200 shadow-xl max-w-5xl mx-auto text-slate-800">

      {/* HEADER RINGKASAN & ACTION BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-700 rounded-lg text-[11px] font-black uppercase tracking-wider mb-1.5">
            <Sparkles size={13} className="text-amber-500" /> SAS 2026 AI Vision Scanner
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Pemeriksa Lembar Jawaban (LJK) Siswa
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Mata Pelajaran: <strong>{mapel}</strong> • 50 PG (3 Kolom Transparan) + 5 Esai Komputasi
          </p>
        </div>

        {/* TOMBOL AKSI CEPAT: KAMERA, UPLOAD, DAN RESET MANUAL */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tombol Kamera LJK Depan */}
          <button
            type="button"
            onClick={() => openCameraFor('depan')}
            disabled={isAiLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-amber-500/20 transition-all disabled:opacity-50"
          >
            <Camera size={15} />
            Kamera LJK (Depan)
          </button>

          {/* Tombol Upload File / Ambil Foto HP */}
          <label className={`inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all shadow-md shadow-slate-900/10 ${isAiLoading ? 'opacity-50 pointer-events-none' : ''}`}>
            {isAiLoading ? <Loader2 size={15} className="animate-spin text-amber-400" /> : <UploadCloud size={15} />}
            {isAiLoading ? 'Memproses...' : 'Upload LJK Depan'}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) processLjkFile(file);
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
            <RotateCcw size={14} /> Reset Form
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

      {/* OVERLAY LOADING SAAT SCANNER BERJALAN */}
      {isAiLoading && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 animate-pulse">
          <Loader2 size={20} className="animate-spin text-amber-600" />
          <div className="text-xs font-bold text-amber-900">
            <p className="font-black">Sedang memproses Lembar Jawaban...</p>
            <p className="text-[11px] text-amber-700 font-medium">{scanStepText}</p>
          </div>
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
            placeholder={`{\n  "jawaban_pilihan_ganda": { "1": "A", "2": "C" },\n  "jawaban_essay": { "1": "Teks esai..." },\n  "skor_essay": { "1": 4 }\n}`}
            value={fastJsonInput}
            onChange={(e) => setFastJsonInput(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-3">
            <button onClick={handleProcessFastInput} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase rounded-xl">
              Terapkan JSON
            </button>
          </div>
        </div>
      )}

      {/* PENCARIAN & IDENTITAS SISWA (TIDAK MERESET JAWABAN SAAT DIKLIK) */}
      <div className="relative mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-xs font-black uppercase tracking-wider text-slate-400">
            Pencarian Siswa (Pilih Setelah Scan / Kapan Saja)
          </label>
          {selectedSiswa && (
            <button
              type="button"
              onClick={() => {
                setSelectedSiswa(null);
                setSearchQuery('');
              }}
              className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1"
            >
              <X size={12} /> Ganti Siswa (Tetap Simpan Jawaban Scan)
            </button>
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
            {suggestions.map(siswa => (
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
      {selectedSiswa && (
        <div className="mb-6 p-4 sm:p-5 bg-gradient-to-r from-amber-50/80 to-orange-50/60 border border-amber-200/80 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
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

          {/* KPI Mini Stat Score */}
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
      )}

      {/* SECTION 1: LEMBAR PILIHAN GANDA (3 KOLOM OVERLAY TRANSPARAN TANPA FONT MENUMPUK) */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-500" />
              Lembar Pilihan Ganda (50 Butir • Grid Transparan)
            </h3>
            <p className="text-[11px] text-slate-400">
              Kotak pilihan transparan semi-translucent agar coretan pena asli di kertas tetap terlihat jelas.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEvaluasi(!showEvaluasi)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-colors ${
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

      {/* SECTION 2: EVALUASI 5 SOAL ESAI & DOKUMEN LEMBAR BELAKANG */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <ClipboardEdit size={18} className="text-amber-500" />
              Evaluasi 5 Soal Esai (Total Bobot 20 Poin)
            </h3>
            <p className="text-[11px] text-slate-400">
              Siswa dapat menulis esai di halaman depan atau dilanjutkan di halaman belakang kertas.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowBobotModal(true)}
            className="inline-flex items-center gap-1 text-xs font-black text-amber-600 hover:text-amber-500 uppercase self-start sm:self-auto"
          >
            <Settings size={13} /> Atur Bobot
          </button>
        </div>

        {/* 📸 KARTU KHUSUS: LEMBAR BELAKANG KERTAS (ESAI LANJUTAN) */}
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
                  Foto halaman belakang jika siswa melanjutkan tulisan esai di balik kertas.
                </p>
              </div>
            </div>

            {/* Tombol Aksi Lembar Belakang */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openCameraFor('belakang')}
                disabled={isAiLoadingBelakang}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase rounded-xl transition-all"
              >
                <Camera size={14} /> Foto Kamera Belakang
              </button>

              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-xs uppercase rounded-xl cursor-pointer transition-all border border-slate-700">
                <UploadCloud size={14} /> Upload Berkas Belakang
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) processLjkBelakangFile(file);
                  }}
                />
              </label>

              {fotoLjkBelakangUrl && (
                <button
                  type="button"
                  onClick={() => scanEsaiLembarBelakang()}
                  disabled={isAiLoadingBelakang}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl transition-all disabled:opacity-50"
                  title="Pindai ulang esai di lembar belakang dengan AI"
                >
                  {isAiLoadingBelakang ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {isAiLoadingBelakang ? 'Membaca...' : 'AI Baca Esai Belakang'}
                </button>
              )}
            </div>
          </div>

          {/* Pratinjau Thumbnail Lembar Belakang */}
          {fotoLjkBelakangUrl && (
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div 
                  onClick={() => setActiveLightboxImage(fotoLjkBelakangUrl)}
                  className="relative w-16 h-20 bg-slate-800 rounded-xl overflow-hidden border border-slate-700 cursor-pointer group shrink-0"
                  title="Klik untuk memperbesar foto lembar belakang"
                >
                  <img src={fotoLjkBelakangUrl} alt="LJK Belakang" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <ZoomIn size={16} className="text-white" />
                  </div>
                </div>

                <div className="text-xs">
                  <p className="font-bold text-slate-200">Foto Halaman Belakang Siap</p>
                  <p className="text-[11px] text-slate-400">
                    Klik gambar untuk memperbesar saat mengoreksi tulisan esai.
                  </p>
                  {fileIdDriveBelakang && (
                    <a href={fileIdDriveBelakang} target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline text-[10px] inline-flex items-center gap-1 mt-0.5">
                      <ExternalLink size={10} /> Link Cloudinary Lembar Belakang
                    </a>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFotoLjkBelakangUrl(null);
                  setFileIdDriveBelakang(null);
                  setRawFileBelakang(null);
                }}
                className="p-2 text-slate-500 hover:text-rose-400 rounded-xl hover:bg-slate-800 transition-colors"
                title="Hapus foto lembar belakang"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>

        {/* 5 KARTU FORM ESAI */}
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((no) => {
            const noStr = no.toString();
            const info = RUBRIK_ESAI_INFO[noStr] || { judul: `Soal Esai ${no}`, soal: '', rubrikDefault: '', maxPoin: 4 };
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
                  {/* Transkripsi Tulisan Tangan Siswa (Bisa Gabungan Depan & Belakang) */}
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
      </div>

      {/* TOMBOL AKSI SIMPAN NILAI */}
      <button
        type="button"
        onClick={() => {
          if (!selectedSiswa) {
            alert("Silakan pilih siswa terlebih dahulu sebelum menyimpan!");
            return;
          }
          setShowPreview(true);
        }}
        className="w-full bg-slate-950 hover:bg-amber-500 hover:text-slate-950 text-white font-black text-xs uppercase tracking-widest py-4.5 rounded-2xl transition-all shadow-xl shadow-slate-950/10 flex items-center justify-center gap-2"
      >
        <Award size={18} />
        Tinjau & Validasi Nilai Akhir (Skala 100)
      </button>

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

            {/* Video Viewfinder */}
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

      {/* LIGHTBOX MODAL UNTUK ZOOM FOTO LEMBAR BELAKANG / DEPAN */}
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
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 text-slate-800 space-y-5 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-sm uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <Settings size={18} className="text-amber-500" />
                  Pengaturan Skema Bobot & Nilai Akhir
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tentukan persentase PG vs Esai agar adil bagi siswa yang kesulitan waktu di esai.
                </p>
              </div>
              <button 
                onClick={() => setShowBobotModal(false)} 
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* KARTU PRESET SKEMA BOBOT */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                Pilih Rasio Bobot (PG : Esai):
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* PRESET 1: 80% PG : 20% ESAI (REKOMENDASI UTAMA) */}
                <button
                  type="button"
                  onClick={() => setFormulaMode('80_20')}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all relative ${
                    formulaMode === '80_20'
                      ? 'border-amber-500 bg-amber-50/80 shadow-md shadow-amber-500/10'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black text-xs text-slate-900 flex items-center gap-1.5">
                      ⭐️ 80% PG : 20% Esai
                    </span>
                    <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-black text-[9px] rounded-full uppercase">
                      Paling Adil
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    <strong>1 poin esai = 1 poin nilai rapor!</strong> Siswa benar 50 PG tetap tuntas KKM 75 (dapat 80) walau esai kosong.
                  </p>
                  <div className="mt-2 text-[10px] font-mono font-bold text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-md inline-block">
                    Rumus: (Benar PG × 1.6) + Skor Esai
                  </div>
                </button>

                {/* PRESET 2: 85% PG : 15% ESAI (PENYELAMAT KKM) */}
                <button
                  type="button"
                  onClick={() => setFormulaMode('85_15')}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                    formulaMode === '85_15'
                      ? 'border-emerald-500 bg-emerald-50/80 shadow-md shadow-emerald-500/10'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black text-xs text-slate-900 flex items-center gap-1.5">
                      🛡️ 85% PG : 15% Esai
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-600 text-white font-bold text-[9px] rounded-full uppercase">
                      Penyelamat
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Sangat cocok jika mayoritas satu kelas kehabisan waktu dan banyak yang tidak menulis esai sama sekali.
                  </p>
                  <div className="mt-2 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-md inline-block">
                    Rumus: (Benar × 1.7) + (Esai × 0.75)
                  </div>
                </button>

                {/* PRESET 3: 75% PG : 25% ESAI */}
                <button
                  type="button"
                  onClick={() => setFormulaMode('75_25')}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                    formulaMode === '75_25'
                      ? 'border-indigo-500 bg-indigo-50/80 shadow-md shadow-indigo-500/10'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black text-xs text-slate-900">
                      ⚖️ 75% PG : 25% Esai
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Komposisi sedang. Siswa 50 PG benar tanpa esai mendapat tepat 75 (garis batas KKM).
                  </p>
                  <div className="mt-2 text-[10px] font-mono font-bold text-indigo-700 bg-indigo-100/60 px-2 py-0.5 rounded-md inline-block">
                    Rumus: (Benar × 1.5) + (Esai × 1.25)
                  </div>
                </button>

                {/* PRESET 4: MENTAH 70 POIN (KISI-KISI ASLI) */}
                <button
                  type="button"
                  onClick={() => setFormulaMode('mentah_70')}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                    formulaMode === 'mentah_70'
                      ? 'border-rose-500 bg-rose-50/80 shadow-md shadow-rose-500/10'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black text-xs text-slate-900">
                      📋 Mentah 70 Poin (Kisi PDF)
                    </span>
                    <span className="px-2 py-0.5 bg-rose-100 text-rose-700 font-bold text-[9px] rounded-full uppercase">
                      Ketat (28.6% Esai)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Pembagian mentah: (PG + Esai) / 70 × 100. Jika esai kosong walau 50 PG benar, nilai hanya 71.4 (Remedial).
                  </p>
                  <div className="mt-2 text-[10px] font-mono font-bold text-rose-700 bg-rose-100/60 px-2 py-0.5 rounded-md inline-block">
                    Rumus: (PG + Esai) ÷ 70 × 100
                  </div>
                </button>
              </div>
            </div>

            {/* SIMULASI NILAI AKTIF */}
            <div className="p-3.5 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-amber-400 block">
                  Simulasi Nilai Siswa Saat Ini:
                </span>
                <p className="text-xs text-slate-300 mt-0.5">
                  PG: <strong>{hasilPG.benar}/50</strong> (+{hasilPG.kontribusiPG} pt) • Esai: <strong>{hasilPG.totalSkorEssay}/{hasilPG.totalBobotEssay || 50}</strong> (+{hasilPG.kontribusiEssay} pt)
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-amber-400">{hasilPG.nilai}</span>
                <span className="text-[10px] text-slate-400 block font-bold">/ 100</span>
              </div>
            </div>

            {/* RINCIAN BOBOT MAKSIMAL PER NOMOR ESAI */}
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Standarisasi Poin Per Butir Esai (Total: {hasilPG.totalBobotEssay || 50}):
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBobotEssay({ "1": 10, "2": 10, "3": 10, "4": 10, "5": 10 })}
                    className="text-[10px] text-amber-600 hover:text-amber-700 font-black underline"
                    title="Atur masing-masing 10 poin (Standar 0-10)"
                  >
                    ⭐️ Standar 10 Pt/Soal
                  </button>
                  <span className="text-slate-300 text-xs">•</span>
                  <button
                    type="button"
                    onClick={() => setBobotEssay({ "1": 4, "2": 6, "3": 4, "4": 4, "5": 2 })}
                    className="text-[10px] text-slate-500 hover:text-slate-700 font-bold underline"
                    title="Reset ke pola kisi-kisi mentah asli (Total 20)"
                  >
                    Kisi-Kisi Asli (20 Pt)
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map(no => (
                  <div key={no} className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-center">
                    <span className="text-[10px] font-bold text-slate-500 block mb-1">No. {no}</span>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={bobotEssay[no.toString()] || 0}
                      onChange={(e) => setBobotEssay({ ...bobotEssay, [no.toString()]: Number(e.target.value) })}
                      className="w-full py-1 text-center font-black text-xs border border-slate-300 rounded-lg bg-white"
                    />
                    <span className="text-[9px] text-slate-400 block mt-0.5">poin</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowBobotModal(false)}
                className="px-6 py-2.5 bg-slate-900 text-white font-black text-xs uppercase tracking-wider rounded-xl hover:bg-amber-500 hover:text-slate-950 transition-colors shadow-md"
              >
                Terapkan & Selesai
              </button>
            </div>
          </div>
        </div>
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
          onConfirm={async () => {
            const res = await simpanKeSupabase(gridDimensions, columnGap, opacity, fileIdDrive, fileIdDriveBelakang);
            alert(res.message);
            if (res.success) {
              setShowPreview(false);
            }
          }}
          loading={loading}
        />
      )}
    </div>
  );
}
