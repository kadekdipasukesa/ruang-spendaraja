// src/pages/RemidiPage.jsx
import React from 'react';
import CbtEngine from '../components/Remidi/cbt/CbtEngine';
import { SOAL_REMIDI_POOL } from '../components/Remidi/soal_remidi_pool';
import { REMIDI_TABLE_PRESET } from '../components/Remidi/cbt/CbtDefaults';

export default function RemidiPage() {
  return (
    <CbtEngine
      title="Remidi SAS Ganjil Informatika 2026"
      subtitle="Sesi Remidi CBT berbasis pengawasan layar penuh. Masukkan Token PIN dari pengawas atau pilih room aktif."
      soalPool={SOAL_REMIDI_POOL}
      tableConfig={REMIDI_TABLE_PRESET}
      checkSasEligibility={true}
      backPath="/pengumuman-sas"
      backLabel="Kembali ke Pengumuman SAS"
    />
  );
}
