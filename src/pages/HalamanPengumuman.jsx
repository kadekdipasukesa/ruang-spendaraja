// src/pages/HalamanPengumuman.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import robotNatureBg from '../assets/pengumuman/robot-nature-bg.jpg';
import ModalLogin from '../components/Navbar/ModalLogin';
import ModalPreviewNilaiSas from '../components/SAS/ModalPreviewNilaiSas';
import { CbtWarningModal } from '../components/Remidi/cbt/CbtAntiCheatModals';
import PengumumanHeader from '../components/PengumumanSas/PengumumanHeader';
import CekNilaiGateCard from '../components/PengumumanSas/CekNilaiGateCard';
import KartuKelulusanSiswa from '../components/PengumumanSas/KartuKelulusanSiswa';
import FotoLjkDanPetaPgSection from '../components/PengumumanSas/FotoLjkDanPetaPgSection';
import KoreksiPgDanEsaiSection from '../components/PengumumanSas/KoreksiPgDanEsaiSection';
import Top10SasShowcase from '../components/PengumumanSas/Top10SasShowcase';
import { usePengumumanData, KKM_SAS_INFORMATIKA } from '../hooks/PengumumanSas/usePengumumanData';
import { triggerTop5PetasanCelebration } from '../utils/petasanCelebration';
import { soundEffects } from '../utils/gameAudio';

export default function HalamanPengumuman() {
  const navigate = useNavigate();
  const {
    user,
    sasRecord,
    sudahIkutSas,
    hasLjkPhoto,
    remidiSubmission,
    top10Sas,
    liveRemidi,
    loading,
    loadingStudentSas,
    handleLoginSuccess,
    handleLogout,
    refreshStudentData,
  } = usePengumumanData();

  const [hasClickedCheck, setHasClickedCheck] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);
  const [selectedTopStudent, setSelectedTopStudent] = useState(null);
  const [accessWarning, setAccessWarning] = useState(null);

  const kal = sasRecord?.parameter_kalibrasi || {};
  const nilaiAkhir = Number(sasRecord?.nilai_akhir ?? kal.nilai_akhir ?? 0);

  // Siswa yang sudah login tetap harus menekan "Cek Nilai" terlebih dahulu
  const handleCheckNilai = async () => {
    await refreshStudentData();
    setHasClickedCheck(true);

    if (sudahIkutSas) {
      const remBest = remidiSubmission
        ? Number(remidiSubmission.skor_terbaik ?? remidiSubmission.nilai_akhir ?? 0)
        : 0;
      if (nilaiAkhir >= KKM_SAS_INFORMATIKA || remBest >= KKM_SAS_INFORMATIKA) {
        triggerTop5PetasanCelebration();
        soundEffects.playSuccess();
        setTimeout(() => soundEffects.playCelebrationFirework(), 300);
      } else {
        soundEffects.playFail();
      }
    }
  };

  // Handler klik item Top 3 / Top 10 Leaderboard: hanya bisa membuka ModalPreviewNilaiSas jika sudah login & ikut SAS
  const handleSelectTopStudent = (row) => {
    if (!user) {
      setAccessWarning({
        title: 'Login Diperlukan',
        message: 'Detail jawaban peserta Top 10 hanya dapat dilihat oleh siswa yang sudah login dan mengikuti SAS 2026.',
        primaryLabel: 'Login Sekarang',
        onPrimaryAction: () => {
          setAccessWarning(null);
          setShowLoginModal(true);
        },
      });
      return;
    }
    if (!sudahIkutSas) {
      setAccessWarning({
        title: 'Preview Detail Terkunci',
        message: 'Hanya peserta yang sudah mengikuti ujian SAS 2026 di sistem yang diperbolehkan melihat detail jawaban peraih Top 10.',
        primaryLabel: 'Mengerti',
      });
      return;
    }
    setSelectedTopStudent({ siswa: row.master_siswa, sasRecord: row });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700 font-bold text-sm">
        <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-md border border-slate-200">
          <span className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <span>Memuat Pengumuman Nilai SAS 2026...</span>
        </div>
      </div>
    );
  }

  const showResultStage = Boolean(user && hasClickedCheck && sudahIkutSas && sasRecord);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-20 font-sans relative overflow-x-hidden">
      {/* BACKGROUND IMAGE TEMA ROBOT & ALAM */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={robotNatureBg}
          alt="Latar Robot dan Alam Spendaraja"
          className="w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/15 via-slate-50/75 to-slate-100/90 backdrop-blur-[1px]" />
      </div>

      {/* HEADER RESMI (TANPA GLOBAL NAVBAR) */}
      <PengumumanHeader
        user={user}
        loadingStudentSas={loadingStudentSas}
        onRefreshStudent={() => refreshStudentData()}
        onLogout={() => {
          setHasClickedCheck(false);
          handleLogout();
        }}
        onOpenLogin={() => setShowLoginModal(true)}
      />

      {/* KONTEN UTAMA 1 KOLOM RAPI (+ PADDING BAWAH UNTUK FLOATING TOP 10 WIDGET) */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-20 space-y-6 pb-20">
        {!showResultStage ? (
          <CekNilaiGateCard
            user={user}
            hasClickedCheck={hasClickedCheck}
            loadingStudentSas={loadingStudentSas}
            sudahIkutSas={sudahIkutSas}
            hasLjkPhoto={hasLjkPhoto}
            onOpenLogin={() => setShowLoginModal(true)}
            onCheckNilai={handleCheckNilai}
          />
        ) : (
          <div className="space-y-6">
            <KartuKelulusanSiswa
              user={user}
              sasRecord={sasRecord}
              nilaiAkhir={nilaiAkhir}
              hasLjkPhoto={hasLjkPhoto}
              remidiSubmission={remidiSubmission}
              onGoToRemidi={() => navigate('/remidi')}
            />

            {/* DEFAULT TERLIHAT: FOTO LJK ASLI & PETA PG BENAR/SALAH (TANPA KUNCI JAWABAN) */}
            <FotoLjkDanPetaPgSection
              sasRecord={sasRecord}
              onZoomImage={(payload) => setZoomImage(payload)}
            />

            {/* DI BAWAHNYA: KOREKSI PG SALAH (PEMBAHASAN TANPA KUNCI) & ESAI (CATATAN GURU + JAWABAN SEHARUSNYA) */}
            <KoreksiPgDanEsaiSection
              sasRecord={sasRecord}
              onZoomImage={(payload) => setZoomImage(payload)}
            />
          </div>
        )}

        {/* FLOATING LIVE-CHAT WIDGET TOP 10 SEBELAH KANAN */}
        <Top10SasShowcase
          top10Sas={top10Sas}
          canPreviewDetail={Boolean(user && sudahIkutSas)}
          onSelectStudent={handleSelectTopStudent}
        />

        {/* Papan Progres Remidi Terbaru */}
        {liveRemidi.length > 0 && (
          <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-3xl p-5 shadow-md space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Papan Progres Remidi Terbaru
            </h3>
            <div className="flex flex-wrap gap-2">
              {liveRemidi.slice(0, 10).map((r) => (
                <div key={r.id} className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center gap-2">
                  <span className="font-bold text-slate-800">{r.master_siswa?.NAMA?.split(' ')[0] || 'Siswa'}</span>
                  <span className={`font-mono font-black ${r.lulus_kkm ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {r.skor_terbaik}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modal Login Langsung */}
      <ModalLogin
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={(loggedUser) => {
          setHasClickedCheck(false);
          handleLoginSuccess(loggedUser);
          setShowLoginModal(false);
        }}
      />

      {/* Modal Detail Top 10 Menggunakan ModalPreviewNilaiSas (Hanya untuk peserta terverifikasi) */}
      {selectedTopStudent && (
        <ModalPreviewNilaiSas
          siswa={selectedTopStudent.siswa}
          sasRecord={selectedTopStudent.sasRecord}
          onClose={() => setSelectedTopStudent(null)}
        />
      )}

      {/* Peringatan In-App Saat Klik Top 10 Belum Login / Belum Ikut SAS */}
      <CbtWarningModal
        isOpen={Boolean(accessWarning)}
        title={accessWarning?.title}
        message={accessWarning?.message}
        primaryLabel={accessWarning?.primaryLabel || 'Mengerti'}
        onPrimaryAction={accessWarning?.onPrimaryAction}
        onClose={() => setAccessWarning(null)}
      />

      {/* Lightbox Zoom LJK / Gambar Soal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-[99999] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="max-w-3xl w-full space-y-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white">
              <span className="text-xs font-black text-amber-300 uppercase">{zoomImage.title}</span>
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="bg-black rounded-2xl overflow-auto max-h-[82vh] border border-slate-700">
              <img src={zoomImage.url} alt={zoomImage.title} className="w-full h-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
