// src/components/Remidi/admin/AdminControlPanel.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import {
  Plus, Play, StopCircle, Zap, KeyRound, Copy, Check, Trash2, X, ShieldCheck, Clock
} from 'lucide-react';
import AdminSettingsGrid from './AdminSettingsGrid';
import AdminPesertaTable from './AdminPesertaTable';
import { IconActionButton } from '../cbt/IconBadgeTip';
import { CbtConfirmActionModal } from '../cbt/CbtAntiCheatModals';
import {
  DEFAULT_EXAM_RULES,
  REMIDI_TABLE_PRESET,
  formatRemainingSeconds,
  computeSessionRemainingSeconds,
} from '../cbt/CbtDefaults';

export default function AdminControlPanel({
  tableConfig = REMIDI_TABLE_PRESET,
  onClose,
  onSelectSessionForFront,
}) {
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [peserta, setPeserta] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingPeserta, setLoadingPeserta] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [notif, setNotif] = useState(null);

  // Modal buat room cepat & konfirmasi in-app
  const [showCreate, setShowCreate] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [newTitle, setNewTitle] = useState(tableConfig.defaultJudul || 'Remidi SAS Informatika Kelas 7');
  const [newDurasi, setNewDurasi] = useState(60);

  const pinCol = tableConfig.pinColumn || 'pin_ujian';

  const notify = (msg, type = 'success') => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 3500);
  };

  const generatePin = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  };

  const fetchPeserta = useCallback(async (sesiId) => {
    if (!sesiId) {
      setPeserta([]);
      return;
    }
    setLoadingPeserta(true);
    try {
      const { data, error } = await supabase
        .from(tableConfig.peserta)
        .select('*, master_siswa(id, NAMA, Kelas, "No Absen", foto_profile)')
        .eq('sesi_id', sesiId)
        .order('joined_at', { ascending: true });
      if (!error) setPeserta(data || []);
    } finally {
      setLoadingPeserta(false);
    }
  }, [tableConfig.peserta]);

  const fetchRooms = useCallback(async (preferId = null) => {
    setLoadingRooms(true);
    try {
      const { data, error } = await supabase
        .from(tableConfig.sesi)
        .select('*')
        .neq('status', 'archived')
        .order('created_at', { ascending: false })
        .limit(25);
      if (error) throw error;
      const list = data || [];
      setRooms(list);

      const target =
        list.find((r) => String(r.id) === String(preferId || selectedRoomId)) || list[0] || null;
      if (target) {
        setSelectedRoomId(target.id);
        fetchPeserta(target.id);
      } else {
        setSelectedRoomId(null);
        setPeserta([]);
      }
    } catch (err) {
      notify('Gagal memuat room: ' + err.message, 'error');
    } finally {
      setLoadingRooms(false);
    }
  }, [tableConfig.sesi, selectedRoomId, fetchPeserta]);

  useEffect(() => {
    fetchRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedRoomId) return;
    const ch = supabase
      .channel(`adm_${tableConfig.peserta}_${selectedRoomId}_${Math.random().toString(36).slice(2, 6)}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: tableConfig.peserta, filter: `sesi_id=eq.${selectedRoomId}` },
        () => fetchPeserta(selectedRoomId)
      )
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [selectedRoomId, tableConfig.peserta, fetchPeserta]);

  const currentSesi = rooms.find((r) => String(r.id) === String(selectedRoomId)) || null;
  const currentPin = currentSesi?.[pinCol] || currentSesi?.pin_ujian || currentSesi?.pin_remidi || '—';

  // Timer sisa waktu room realtime di Admin (otomatis format `1d xxh xxm xxs` jika >= 24 jam)
  const [adminRemainingSec, setAdminRemainingSec] = useState(0);
  useEffect(() => {
    if (!currentSesi) {
      setAdminRemainingSec(0);
      return undefined;
    }
    const updateTick = () => {
      setAdminRemainingSec(computeSessionRemainingSeconds(currentSesi));
    };
    updateTick();
    const timer = setInterval(updateTick, 1000);
    return () => clearInterval(timer);
  }, [currentSesi]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setActionLoading(true);
    try {
      const pin = generatePin();
      const now = new Date();
      const end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const payload = {
        [pinCol]: pin,
        ...(tableConfig.sesi === 'remidi_sesi' ? { pin_remidi: pin } : {}),
        judul: newTitle.trim(),
        mata_pelajaran: 'Informatika',
        program_kode: tableConfig.programKode,
        durasi_menit: Math.max(5, Math.min(43200, parseInt(newDurasi, 10) || 60)),
        kkm: 70,
        status: 'waiting',
        waktu_mulai: now.toISOString(),
        waktu_selesai: end.toISOString(),
        config_ujian: DEFAULT_EXAM_RULES,
      };
      let { data, error } = await supabase.from(tableConfig.sesi).insert([payload]).select().single();
      if (error && error.message?.includes('pin_remidi')) {
        delete payload.pin_remidi;
        const retry = await supabase.from(tableConfig.sesi).insert([payload]).select().single();
        data = retry.data;
        error = retry.error;
      }
      if (error) throw error;
      setShowCreate(false);
      notify(`Room baru dibuat dengan PIN ${pin}`);
      await fetchRooms(data.id);
    } catch (err) {
      notify('Gagal membuat room: ' + err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const updateRoom = async (patch, successText) => {
    if (!currentSesi) return;
    setActionLoading(true);
    try {
      const { error } = await supabase
        .from(tableConfig.sesi)
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', currentSesi.id);
      if (error) throw error;
      if (successText) notify(successText);
      await fetchRooms(currentSesi.id);
    } catch (err) {
      notify('Gagal memperbarui room: ' + err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartExam = async () => {
    if (!currentSesi) return;
    setActionLoading(true);
    try {
      await supabase
        .from(tableConfig.sesi)
        .update({ status: 'starting', updated_at: new Date().toISOString() })
        .eq('id', currentSesi.id);
      notify('Countdown 3 detik dimulai untuk peserta...');
      setTimeout(async () => {
        await supabase
          .from(tableConfig.sesi)
          .update({
            status: 'ongoing',
            waktu_mulai: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', currentSesi.id);
        await fetchRooms(currentSesi.id);
        setActionLoading(false);
      }, 4200);
    } catch (err) {
      notify('Gagal memulai sesi: ' + err.message, 'error');
      setActionLoading(false);
    }
  };

  const handleUnblockStudent = async (p) => {
    await supabase
      .from(tableConfig.peserta)
      .update({
        status_ujian: 'ongoing',
        cheat_count: 0,
        waktu_mulai_kerja: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      })
      .eq('id', p.id);
    notify(`Akses ${p.master_siswa?.NAMA || 'siswa'} dibuka kembali!`);
    fetchPeserta(selectedRoomId);
  };

  const handleResetAttempts = async (p) => {
    await supabase
      .from(tableConfig.peserta)
      .update({ attempt_count: 1 })
      .eq('id', p.id);
    notify(`Percobaan ${p.master_siswa?.NAMA || 'siswa'} direset ke #1.`);
    fetchPeserta(selectedRoomId);
  };

  const handleRemoveStudent = (p) => {
    setConfirmAction({
      title: 'Keluarkan Peserta',
      message: `Keluarkan ${p.master_siswa?.NAMA || 'peserta ini'} dari sesi?`,
      confirmLabel: 'Ya, Keluarkan',
      onConfirm: async () => {
        setConfirmAction(null);
        await supabase.from(tableConfig.peserta).delete().eq('id', p.id);
        notify('Peserta dikeluarkan.');
        fetchPeserta(selectedRoomId);
      },
    });
  };

  return (
    <div className="space-y-4 text-white">
      {/* Banner Notifikasi */}
      {notif && (
        <div
          className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            notif.type === 'error'
              ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
          }`}
        >
          <span>{notif.msg}</span>
          <button type="button" onClick={() => setNotif(null)}><X size={14} /></button>
        </div>
      )}

      {/* Header Panel & Toolbar Kontrol Ikon */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                Kontrol Room &amp; Pengaturan CBT
              </h2>
              <p className="text-[11px] text-slate-400">
                Modular Reusable Engine • Arahkan kursor ke ikon untuk keterangan fitur
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs cursor-pointer"
            >
              <Plus size={14} /> Buat Room
            </button>

            {onClose && (
              <IconActionButton
                icon={X}
                tooltip="Tutup Panel Admin"
                onClick={onClose}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
              />
            )}
          </div>
        </div>

        {/* Pemilih Room + Token PIN + Aksi Sesi Ikon */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
            <select
              value={selectedRoomId || ''}
              onChange={(e) => {
                setSelectedRoomId(e.target.value);
                fetchPeserta(e.target.value);
              }}
              disabled={loadingRooms || rooms.length === 0}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400 max-w-xs sm:max-w-sm"
            >
              {rooms.length === 0 ? (
                <option value="">Belum ada room aktif</option>
              ) : (
                rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    [{r[pinCol] || r.pin_ujian}] {r.judul} ({r.status?.toUpperCase()})
                  </option>
                ))
              )}
            </select>

            {currentSesi && (
              <div className="inline-flex items-center gap-1.5 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5">
                <span className="font-mono font-black text-amber-300 text-sm">{currentPin}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(currentPin);
                    setCopiedPin(true);
                    setTimeout(() => setCopiedPin(false), 1800);
                  }}
                  title="Salin Token PIN"
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedPin ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                </button>
              </div>
            )}

            {currentSesi && (
              <div
                title={`Sisa waktu sesi (Durasi total: ${currentSesi.durasi_menit || 60} menit)`}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 border font-mono font-black text-xs ${
                  currentSesi.status === 'finished' || adminRemainingSec === 0
                    ? 'bg-slate-950 border-slate-700 text-slate-400'
                    : currentSesi.status === 'waiting' || currentSesi.status === 'starting'
                      ? 'bg-sky-500/10 border-sky-500/30 text-sky-300'
                      : adminRemainingSec <= 300
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300 animate-pulse'
                        : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                }`}
              >
                <Clock size={13} />
                <span>
                  {currentSesi.status === 'finished'
                    ? 'Selesai'
                    : currentSesi.status === 'waiting' || currentSesi.status === 'starting'
                      ? `Durasi: ${formatRemainingSeconds(adminRemainingSec)}`
                      : `Sisa: ${formatRemainingSeconds(adminRemainingSec)}`}
                </span>
              </div>
            )}
          </div>

          {currentSesi && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(currentSesi.status === 'waiting' || currentSesi.status === 'active') && (
                <IconActionButton
                  icon={Play}
                  badgeText="Mulai"
                  tooltip="Mulai Ujian dengan Countdown 3 Detik"
                  disabled={actionLoading}
                  onClick={handleStartExam}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500"
                />
              )}

              {currentSesi.status === 'starting' && (
                <IconActionButton
                  icon={Zap}
                  badgeText="Buka"
                  tooltip="Buka Soal Langsung (Set Ongoing)"
                  disabled={actionLoading}
                  onClick={() => updateRoom({ status: 'ongoing', waktu_mulai: new Date().toISOString() }, 'Soal dibuka!')}
                  className="bg-sky-600 hover:bg-sky-500 text-white border-sky-500"
                />
              )}

              {currentSesi.status === 'ongoing' && (
                <IconActionButton
                  icon={StopCircle}
                  badgeText="Stop"
                  tooltip="Akhiri Sesi Ujian Sekarang"
                  disabled={actionLoading}
                  onClick={() => {
                    setConfirmAction({
                      title: 'Akhiri Sesi Ujian',
                      message: 'Akhiri room ini sekarang untuk seluruh peserta?',
                      confirmLabel: 'Ya, Akhiri',
                      onConfirm: () => {
                        setConfirmAction(null);
                        updateRoom({ status: 'finished' }, 'Sesi ujian diakhiri.');
                      },
                    });
                  }}
                  className="bg-rose-600 hover:bg-rose-500 text-white border-rose-500"
                />
              )}

              <IconActionButton
                icon={KeyRound}
                tooltip="Ganti PIN Baru & Kembalikan Room ke Ruang Tunggu (Waiting)"
                disabled={actionLoading}
                onClick={() => {
                  const nextPin = generatePin();
                  const pinPatch = {
                    [pinCol]: nextPin,
                    ...(tableConfig.sesi === 'remidi_sesi' && Object.prototype.hasOwnProperty.call(currentSesi, 'pin_remidi')
                      ? { pin_remidi: nextPin }
                      : {}),
                    status: 'waiting',
                  };
                  updateRoom(pinPatch, `PIN baru: ${nextPin} (Ruang Tunggu)`);
                }}
              />

              {onSelectSessionForFront && (
                <IconActionButton
                  icon={Zap}
                  tooltip="Gunakan PIN Room Ini di Layar Masuk Siswa"
                  onClick={() => onSelectSessionForFront(currentPin)}
                  className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30"
                />
              )}

              <IconActionButton
                icon={Trash2}
                tooltip="Arsipkan / Hapus Room Ini"
                disabled={actionLoading}
                onClick={() => {
                  setConfirmAction({
                    title: 'Arsipkan Room',
                    message: `Arsipkan room [${currentPin}] ${currentSesi.judul}?`,
                    confirmLabel: 'Ya, Arsipkan',
                    onConfirm: () => {
                      setConfirmAction(null);
                      updateRoom({ status: 'archived' }, 'Room diarsipkan.');
                    },
                  });
                }}
                className="bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30"
              />
            </div>
          )}
        </div>
      </div>

      {/* Pengaturan Aturan Berbasis Ikon + Hover Tooltip */}
      {currentSesi && (
        <AdminSettingsGrid
          currentSesi={currentSesi}
          saving={actionLoading}
          onSaveSettings={(payload) => updateRoom(payload, 'Pengaturan aturan room tersimpan!')}
        />
      )}

      {/* Tabel Monitoring Peserta */}
      {currentSesi && (
        <AdminPesertaTable
          sesi={currentSesi}
          peserta={peserta}
          loading={loadingPeserta}
          onUnblockStudent={handleUnblockStudent}
          onResetAttempts={handleResetAttempts}
          onRemoveStudent={handleRemoveStudent}
        />
      )}

      {/* Modal Buat Room Baru */}
      {showCreate && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Buat Room Sesi Baru</h3>
              <button type="button" onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateRoom} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">Judul Room</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  Durasi (Menit) — isi &gt;= 1440 untuk 1 hari+
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={5}
                    max={43200}
                    required
                    value={newDurasi}
                    onChange={(e) => setNewDurasi(e.target.value)}
                    className="w-32 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-amber-300 outline-none"
                  />
                  <span className="text-xs font-mono text-slate-300">
                    = {formatRemainingSeconds((parseInt(newDurasi, 10) || 60) * 60)}
                  </span>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold">
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  {actionLoading ? 'Membuat...' : 'Buat & Generate PIN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CbtConfirmActionModal
        isOpen={Boolean(confirmAction)}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmLabel={confirmAction?.confirmLabel || 'Ya, Lanjutkan'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => confirmAction?.onConfirm?.()}
      />
    </div>
  );
}
