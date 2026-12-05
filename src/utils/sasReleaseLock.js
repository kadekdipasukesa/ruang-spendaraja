// src/utils/sasReleaseLock.js
import { useState, useEffect } from 'react';

// Jadwal pembukaan otomatis Peta & Koreksi Pilihan Ganda (8 Desember 2026, 00:00 WITA / GMT+8)
export const PG_MAP_UNLOCK_AT_ISO = '2026-12-08T00:00:00+08:00';
export const PG_MAP_UNLOCK_AT_MS = Date.parse(PG_MAP_UNLOCK_AT_ISO);
export const PG_MAP_UNLOCK_LABEL = 'Selasa, 8 Desember 2026 • Pukul 00:00 WITA';

export function isPgMapUnlocked(nowMs = Date.now()) {
  return nowMs >= PG_MAP_UNLOCK_AT_MS;
}

export function formatRemainingToUnlock(nowMs = Date.now()) {
  const diff = PG_MAP_UNLOCK_AT_MS - nowMs;
  if (diff <= 0) return 'Sudah terbuka';

  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const parts = [];
  if (days > 0) parts.push(`${days} hari`);
  if (hours > 0 || days > 0) parts.push(`${hours} jam`);
  parts.push(`${minutes} menit lagi`);
  return parts.join(' ');
}

/**
 * Hook realtime ringan agar tampilan otomatis terbuka saat melewati 8 Des 2026 00:00 WITA
 */
export function usePgMapUnlockStatus() {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (isPgMapUnlocked(nowMs)) return undefined;

    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);

    return () => clearInterval(timer);
  }, [nowMs]);

  return {
    isUnlocked: isPgMapUnlocked(nowMs),
    unlockLabel: PG_MAP_UNLOCK_LABEL,
    remainingText: formatRemainingToUnlock(nowMs),
  };
}
