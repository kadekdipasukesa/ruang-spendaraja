// src/components/Remidi/admin/AdminPesertaTable.jsx
import React, { useState, useMemo } from 'react';
import {
  Users, Search, Unlock, RotateCcw, Trash2, Download, CheckCircle2, ShieldAlert, Clock
} from 'lucide-react';
import { IconActionButton } from '../cbt/IconBadgeTip';

const STATUS_BADGE = {
  waiting: 'bg-slate-800 text-slate-300 border-slate-700',
  working: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  ongoing: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  submitted: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  blocked: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export default function AdminPesertaTable({
  sesi,
  peserta = [],
  loading = false,
  onUnblockStudent,
  onResetAttempts,
  onRemoveStudent,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const stats = useMemo(() => {
    let working = 0;
    let submitted = 0;
    let blocked = 0;
    peserta.forEach((p) => {
      if (p.status_ujian === 'blocked') blocked++;
      else if (p.status_ujian === 'submitted') submitted++;
      else if (p.status_ujian === 'working' || p.status_ujian === 'ongoing') working++;
    });
    return { total: peserta.length, working, submitted, blocked };
  }, [peserta]);

  const filtered = useMemo(() => {
    return peserta.filter((p) => {
      const nama = (p.master_siswa?.NAMA || '').toLowerCase();
      const kelas = (p.master_siswa?.Kelas || '').toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchText = !q || nama.includes(q) || kelas.includes(q);
      const matchStatus =
        filterStatus === 'all' ||
        p.status_ujian === filterStatus ||
        (filterStatus === 'ongoing' && (p.status_ujian === 'ongoing' || p.status_ujian === 'working'));
      return matchText && matchStatus;
    });
  }, [peserta, searchQuery, filterStatus]);

  const handleDownloadCsv = () => {
    if (peserta.length === 0) return;
    const headers = [
      'No', 'Nama Siswa', 'Kelas', 'Absen', 'Status', 'Percobaan',
      'Cheat Count', 'Skor Murni', 'Nilai Akhir', 'Skor Terbaik'
    ];
    const rows = peserta.map((p, idx) => {
      const s = p.master_siswa || {};
      return [
        idx + 1,
        `"${(s.NAMA || 'Siswa').replace(/"/g, '""')}"`,
        `"${s.Kelas || '-'}"`,
        s['No Absen'] || '-',
        p.status_ujian || '-',
        p.attempt_count || 1,
        p.cheat_count || 0,
        p.raw_score ?? p.nilai_akhir ?? 0,
        p.nilai_akhir ?? 0,
        p.skor_terbaik ?? p.nilai_akhir ?? 0
      ].join(',');
    });
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (sesi?.pin_remidi || sesi?.pin_ujian || 'remidi').toLowerCase();
    a.download = `rekap_peserta_${slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30">
            <Users size={16} />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-black text-white">
              Monitoring Peserta ({stats.total})
            </h4>
            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 mt-0.5">
              <span className="text-sky-300 font-bold"><Clock size={10} className="inline" /> Aktif: {stats.working}</span>
              <span className="text-emerald-300 font-bold"><CheckCircle2 size={10} className="inline" /> Selesai: {stats.submitted}</span>
              <span className="text-rose-300 font-bold"><ShieldAlert size={10} className="inline" /> Diblokir: {stats.blocked}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama/kelas..."
              className="bg-slate-950 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-amber-400 w-44 sm:w-52"
            />
          </div>

          <IconActionButton
            icon={Download}
            badgeText="CSV"
            tooltip="Unduh Rekap Nilai Peserta (.CSV)"
            onClick={handleDownloadCsv}
            disabled={peserta.length === 0}
            className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30"
          />
        </div>
      </div>

      {/* Filter Status Pills */}
      <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
        {[
          { id: 'all', label: `Semua (${stats.total})` },
          { id: 'ongoing', label: `Mengerjakan (${stats.working})` },
          { id: 'submitted', label: `Terkumpul (${stats.submitted})` },
          { id: 'blocked', label: `Terblokir (${stats.blocked})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3 py-1 rounded-xl border transition cursor-pointer ${
              filterStatus === tab.id
                ? 'bg-amber-500 text-slate-950 border-amber-400 font-black'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tabel */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-950 text-slate-400 text-[10px] uppercase tracking-wider font-black border-b border-slate-800">
              <th className="px-3.5 py-3">Siswa</th>
              <th className="px-3 py-3 text-center">Status</th>
              <th className="px-3 py-3 text-center">Uji</th>
              <th className="px-3 py-3 text-center">Cheat</th>
              <th className="px-3 py-3 text-right">Nilai</th>
              <th className="px-3 py-3 text-right">Terbaik</th>
              <th className="px-3.5 py-3 text-right">Aksi Cepat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-400">
                  Memuat daftar peserta...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500">
                  Belum ada peserta pada filter ini.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const s = p.master_siswa || {};
                const badgeCls = STATUS_BADGE[p.status_ujian] || STATUS_BADGE.waiting;
                return (
                  <tr key={p.id} className="hover:bg-slate-900/70 transition-colors">
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        {s.foto_profile ? (
                          <img src={s.foto_profile} alt={s.NAMA} className="w-7 h-7 rounded-lg object-cover border border-slate-700 shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded-lg bg-slate-800 text-amber-300 font-black text-[11px] flex items-center justify-center shrink-0">
                            {s.NAMA?.charAt(0) || 'S'}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate max-w-[160px] sm:max-w-xs">{s.NAMA || 'Siswa'}</p>
                          <p className="text-[10px] text-slate-400">
                            {s.Kelas || '-'} • Absen {s['No Absen'] || '-'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black uppercase ${badgeCls}`}>
                        {p.status_ujian}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-bold text-sky-300">
                      #{p.attempt_count || 1}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`font-mono font-black ${p.cheat_count > 0 ? 'text-rose-400' : 'text-slate-500'}`}>
                        {p.cheat_count || 0}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-black text-amber-300">
                      {p.nilai_akhir ?? '-'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-black text-emerald-300">
                      {p.skor_terbaik ?? p.nilai_akhir ?? '-'}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <IconActionButton
                          icon={Unlock}
                          tooltip="Buka Blokir / Set Status Mengerjakan & Reset Cheat Count"
                          onClick={() => onUnblockStudent?.(p)}
                          className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30 p-1.5"
                        />
                        <IconActionButton
                          icon={RotateCcw}
                          tooltip="Reset Jumlah Percobaan Menjadi #1"
                          onClick={() => onResetAttempts?.(p)}
                          className="bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border-sky-500/30 p-1.5"
                        />
                        <IconActionButton
                          icon={Trash2}
                          tooltip="Keluarkan Peserta Ini dari Sesi"
                          onClick={() => onRemoveStudent?.(p)}
                          className="bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30 p-1.5"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
