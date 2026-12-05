// src/pages/AdminRemidi.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getStoredUserSession } from '../utils/authStorage';
import AdminControlPanel from '../components/Remidi/admin/AdminControlPanel';
import { REMIDI_TABLE_PRESET } from '../components/Remidi/cbt/CbtDefaults';

export default function AdminRemidi() {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const user = getStoredUserSession();
    if (!user || (user.role !== 'admin' && user.role_2 !== 'pengurus_lab')) {
      navigate('/');
      return;
    }
    setAuthorized(true);
  }, [navigate]);

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6 md:p-8 pt-24 md:pt-28 pb-16">
      <div className="max-w-6xl mx-auto space-y-4">
        <button
          type="button"
          onClick={() => navigate('/pengumuman-sas')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft size={14} /> Kembali ke Pengumuman SAS
        </button>

        <AdminControlPanel tableConfig={REMIDI_TABLE_PRESET} />
      </div>
    </div>
  );
}
