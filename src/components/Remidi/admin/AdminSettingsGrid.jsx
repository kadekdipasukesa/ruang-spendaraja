// src/components/Remidi/admin/AdminSettingsGrid.jsx
import React, { useState, useEffect } from 'react';
import {
  Clock, RotateCcw, Award, Target, Gauge, ShieldAlert, Timer,
  Shuffle, ListFilter, ShieldCheck, Edit3, Lock, BookOpen,
  GraduationCap, Save, Sliders
} from 'lucide-react';
import { normalizeExamConfig, formatRemainingSeconds } from '../cbt/CbtDefaults';

function SettingNumberIconTile({
  icon: Icon,
  shortTag,
  tooltip,
  value,
  min,
  max,
  step = 1,
  onChange,
  accentClass = 'text-amber-300 border-slate-700 focus-within:border-amber-400',
}) {
  return (
    <div
      title={tooltip}
      className={`relative group bg-slate-950/90 border rounded-2xl p-2.5 flex items-center justify-between gap-2 transition-all ${accentClass}`}
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <Icon size={15} />
        <span className="text-[10px] font-black uppercase tracking-wider opacity-80">
          {shortTag}
        </span>
      </div>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-center font-mono font-black text-xs text-white outline-none focus:border-amber-400"
      />
      <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-[10px] font-bold whitespace-nowrap shadow-2xl z-40">
        {tooltip}
      </span>
    </div>
  );
}

function SettingToggleIconTile({
  icon: Icon,
  shortTag,
  tooltip,
  checked,
  onToggle,
}) {
  return (
    <div className="relative group">
      <button
        type="button"
        onClick={onToggle}
        title={tooltip}
        aria-label={tooltip}
        className={`w-full px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
          checked
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-sm'
            : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon size={15} className="shrink-0" />
          <span className="text-[10px] font-black uppercase tracking-wider truncate">
            {shortTag}
          </span>
        </div>
        <span
          className={`px-1.5 py-0.5 rounded-md font-mono font-black text-[9px] shrink-0 ${
            checked ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
          }`}
        >
          {checked ? 'ON' : 'OFF'}
        </span>
      </button>
      <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-[10px] font-bold whitespace-nowrap shadow-2xl z-40">
        {tooltip}
      </span>
    </div>
  );
}

export default function AdminSettingsGrid({
  currentSesi,
  onSaveSettings,
  saving = false,
}) {
  const [durasiMenit, setDurasiMenit] = useState(60);
  const [targetKelas, setTargetKelas] = useState('ALL');
  const [cfg, setCfg] = useState(() => normalizeExamConfig());
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (!currentSesi) return;
    setDurasiMenit(currentSesi.durasi_menit || 60);
    setTargetKelas(currentSesi.target_kelas || 'ALL');
    setCfg(normalizeExamConfig(currentSesi.config_ujian, currentSesi.kkm));
  }, [currentSesi]);

  const updateField = (key, val) => {
    setCfg((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = () => {
    const cleanDurasi = Math.max(5, Math.min(43200, parseInt(durasiMenit, 10) || 60));
    const cleanConfig = {
      ...cfg,
      max_pengulangan: Math.max(1, Math.min(50, parseInt(cfg.max_pengulangan, 10) || 5)),
      skor_max_lewat: Math.max(0, Math.min(100, parseInt(cfg.skor_max_lewat, 10) || 70)),
      max_pelanggaran: Math.max(1, Math.min(20, parseInt(cfg.max_pelanggaran, 10) || 3)),
      bobot_nilai: Math.max(10, Math.min(1000, parseInt(cfg.bobot_nilai, 10) || 100)),
      kkm: Math.max(0, Math.min(100, parseInt(cfg.kkm, 10) || 70)),
      grace_period_ms: Math.max(500, Math.min(10000, parseInt(cfg.grace_period_ms, 10) || 1200)),
    };
    onSaveSettings?.({
      durasi_menit: cleanDurasi,
      kkm: cleanConfig.kkm,
      target_kelas: targetKelas.trim() || 'ALL',
      config_ujian: cleanConfig,
    });
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Sliders size={16} />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-black text-white">
              Pengaturan Aturan Sesi (Sorot Ikon untuk Detail)
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            {expanded ? 'Ringkas' : 'Buka Setting'}
          </button>
          <button
            type="button"
            disabled={saving || !currentSesi}
            onClick={handleSave}
            title="Simpan seluruh pengaturan aturan room ini"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-xs cursor-pointer"
          >
            <Save size={13} />
            <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-3">
          {/* Baris Angka / Parameter Utama (Ikon + Tag Mikro + Hover Tooltip) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            <SettingNumberIconTile
              icon={Clock}
              shortTag="Durasi"
              tooltip={`Durasi pengerjaan dalam menit (${formatRemainingSeconds((parseInt(durasiMenit, 10) || 60) * 60)}) — bisa >= 1440 untuk > 24 jam`}
              value={durasiMenit}
              min={5}
              max={43200}
              onChange={(v) => setDurasiMenit(v)}
            />
            <SettingNumberIconTile
              icon={RotateCcw}
              shortTag="Max Uji"
              tooltip="Maksimal percobaan untuk meraih nilai penuh (Default: 5x)"
              value={cfg.max_pengulangan}
              min={1}
              max={50}
              onChange={(v) => updateField('max_pengulangan', v)}
              accentClass="text-sky-300 border-slate-700"
            />
            <SettingNumberIconTile
              icon={Award}
              shortTag="Cap Nilai"
              tooltip="Batas skor maksimal jika percobaan melebihi batas pengulangan (Default: 70)"
              value={cfg.skor_max_lewat}
              min={0}
              max={100}
              onChange={(v) => updateField('skor_max_lewat', v)}
            />
            <SettingNumberIconTile
              icon={Target}
              shortTag="KKM"
              tooltip="Batas nilai kelulusan KKM / Kriteria Ketuntasan (Default: 70)"
              value={cfg.kkm}
              min={0}
              max={100}
              onChange={(v) => updateField('kkm', v)}
              accentClass="text-emerald-300 border-slate-700"
            />
            <SettingNumberIconTile
              icon={Gauge}
              shortTag="Bobot"
              tooltip="Skor maksimum sempurna ujian (Default: 100)"
              value={cfg.bobot_nilai}
              min={10}
              max={1000}
              onChange={(v) => updateField('bobot_nilai', v)}
            />
            <SettingNumberIconTile
              icon={ShieldAlert}
              shortTag="AntiCheat"
              tooltip="Batas jumlah pelanggaran sebelum peserta terblokir otomatis (Default: 3x)"
              value={cfg.max_pelanggaran}
              min={1}
              max={20}
              onChange={(v) => updateField('max_pelanggaran', v)}
              accentClass="text-rose-300 border-slate-700"
            />
            <SettingNumberIconTile
              icon={Timer}
              shortTag="Jeda ms"
              tooltip="Toleransi pindah jendela sebelum dihitung curang dalam milidetik (Default: 1200ms)"
              value={cfg.grace_period_ms}
              min={500}
              max={10000}
              step={100}
              onChange={(v) => updateField('grace_period_ms', v)}
              accentClass="text-purple-300 border-slate-700"
            />
          </div>

          {/* Baris Saklar Toggle (Ikon + Status ON/OFF + Hover Tooltip) + Filter Kelas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 items-center">
            <SettingToggleIconTile
              icon={Shuffle}
              shortTag="Acak Soal"
              tooltip="Acak urutan 50 soal berbeda untuk tiap peserta"
              checked={cfg.acak_soal}
              onToggle={() => updateField('acak_soal', !cfg.acak_soal)}
            />
            <SettingToggleIconTile
              icon={ListFilter}
              shortTag="Acak Opsi"
              tooltip="Acak posisi pilihan A/B/C/D per nomor soal"
              checked={cfg.acak_opsi}
              onToggle={() => updateField('acak_opsi', !cfg.acak_opsi)}
            />
            <SettingToggleIconTile
              icon={ShieldCheck}
              shortTag="Proteksi"
              tooltip="Aktifkan wajib Fullscreen, Anti-Tab, Anti-Blur & Anti Split-Screen"
              checked={cfg.strict_anti_cheat}
              onToggle={() => updateField('strict_anti_cheat', !cfg.strict_anti_cheat)}
            />
            <SettingToggleIconTile
              icon={Edit3}
              shortTag="Revisi"
              tooltip="Izinkan siswa mengklik Perbaiki Jawaban setelah submit selama waktu masih ada"
              checked={cfg.ijinkan_perbaikan}
              onToggle={() => updateField('ijinkan_perbaikan', !cfg.ijinkan_perbaikan)}
            />
            <SettingToggleIconTile
              icon={Lock}
              shortTag="Kunci Jam"
              tooltip="Otomatis kunci tombol perbaiki saat durasi ujian habis"
              checked={cfg.kunci_saat_waktu_habis}
              onToggle={() => updateField('kunci_saat_waktu_habis', !cfg.kunci_saat_waktu_habis)}
            />
            <SettingToggleIconTile
              icon={BookOpen}
              shortTag="Bahas"
              tooltip="Izinkan peserta melihat pembahasan & kunci setelah mengumpulkan"
              checked={cfg.ijinkan_review}
              onToggle={() => updateField('ijinkan_review', !cfg.ijinkan_review)}
            />
            <SettingToggleIconTile
              icon={GraduationCap}
              shortTag="Khusus <KKM"
              tooltip="Jika ON, hanya siswa dengan nilai SAS < KKM yang bisa ikut Remidi (Matikan untuk Ulangan Umum)"
              checked={cfg.hanya_dibawah_kkm}
              onToggle={() => updateField('hanya_dibawah_kkm', !cfg.hanya_dibawah_kkm)}
            />

            {/* Target Kelas Ringkas */}
            <div
              title="Batasi akses kelas (isi ALL untuk semua kelas 7, atau misal 7.1)"
              className="relative group bg-slate-950/90 border border-slate-700 rounded-2xl px-2.5 py-2 flex items-center justify-between gap-1.5"
            >
              <span className="text-[10px] font-black uppercase text-slate-400">Kls</span>
              <input
                type="text"
                value={targetKelas}
                onChange={(e) => setTargetKelas(e.target.value)}
                placeholder="ALL"
                className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-center font-mono font-black text-[11px] text-amber-300 outline-none"
              />
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-[10px] font-bold whitespace-nowrap shadow-2xl z-40">
                Target kelas peserta (ALL atau misal 7.1)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
