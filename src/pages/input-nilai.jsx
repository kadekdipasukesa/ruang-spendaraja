import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import FormInputManual from '../components/SAS/FormInputManual';
import StatusPenilaianKelas from '../components/SAS/StatusPenilaianKelas';

export default function InputNilaiPage() {
  const formRef = useRef(null);

  const handleSelectStudent = (siswa) => {
    window.dispatchEvent(new CustomEvent('sas-select-student', { detail: siswa }));
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-36 px-4 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <Link to="/bee-2026" className="inline-flex items-center gap-2 text-slate-400 hover:text-amber-500 font-bold text-xs uppercase mb-3 transition-colors">
            <ArrowLeft size={14} /> Kembali ke Dashboard
          </Link>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">
            Sistem Input <span className="text-amber-500">Nilai SAS</span>
          </h1>
          <p className="text-slate-400 text-xs font-bold mt-1 uppercase tracking-widest">
            SMP Negeri 2 Singaraja — Tahun Pelajaran 2026
          </p>
        </div>

        {/* Panel Status Progres Penilaian Kelas 7.1 - 7.11 (Show / Hide & Preview Nilai) */}
        <StatusPenilaianKelas
          mapel="Informatika"
          onSelectStudentForGrading={handleSelectStudent}
        />

        {/* Memanggil Form Input Manual & Scanner AI dengan Pencarian Dinamis */}
        <div ref={formRef}>
          <FormInputManual />
        </div>
      </div>
    </div>
  );
}
