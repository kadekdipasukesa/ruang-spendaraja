// src/components/SAS/AiProviderToggle.jsx
import React from 'react';

export const AI_PROVIDER_OPTIONS = [
  {
    id: 'free',
    shortLabel: '🆓 Free (4 Akun)',
    label: '🆓 Free Tier (4 Akun Google)',
    desc: 'Rotasi otomatis 4 API Key Google gratis (Rp 0, tanpa kurangi saldo RelayRouter).',
    badgeClass: 'bg-emerald-600 text-white'
  },
  {
    id: 'relayrouter',
    shortLabel: '⚡ RelayRouter',
    label: '⚡ RelayRouter (Berbayar)',
    desc: 'Langsung On-Demand via api.relayrouter.ai (~8s/lembar, anti-limit 20/hari, pakai saldo).',
    badgeClass: 'bg-amber-500 text-slate-950'
  },
  {
    id: 'hybrid',
    shortLabel: '🛡️ Hybrid',
    label: '🛡️ Hybrid (Free → RelayRouter)',
    desc: 'Utamakan 4 Key Google gratis dulu; otomatis pindah ke RelayRouter hanya jika semua free habis.',
    badgeClass: 'bg-sky-600 text-white'
  }
];

export default function AiProviderToggle({ provider, setProvider, compact = false }) {
  return (
    <div className={`inline-flex items-center p-1 rounded-xl border ${
      compact ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
    }`}>
      {AI_PROVIDER_OPTIONS.map((opt) => {
        const isActive = provider === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setProvider(opt.id)}
            title={opt.desc}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all ${
              isActive
                ? opt.badgeClass + ' shadow-xs'
                : compact
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
