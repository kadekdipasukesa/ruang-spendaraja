// src/utils/sasCloudinaryUpload.js
// Helper client-side untuk kompresi cepat & unggah foto LJK terstruktur ke Cloudinary via backend signed API

/**
 * Mengompresi File/Blob/URL gambar menjadi Data URL JPEG berkualitas tinggi untuk arsip LJK & AI.
 * @param {File|Blob|string} source - File gambar atau URL gambar
 * @param {number} maxDimension - Dimensi sisi terpanjang maksimal dalam piksel (default 1500px)
 * @param {number} quality - Kualitas JPEG 0-1 (default 0.82)
 * @returns {Promise<string>} - Data URL "data:image/jpeg;base64,..."
 */
export async function prepareLjkJpegDataUrl(source, maxDimension = 1500, quality = 0.82) {
  let blob = source;
  if (typeof source === 'string') {
    if (source.startsWith('data:image/')) {
      return source;
    }
    const resp = await fetch(source);
    if (!resp.ok) throw new Error('Gagal mengunduh gambar dari tautan.');
    blob = await resp.blob();
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => resolve(ev.target.result);
      img.onload = () => {
        try {
          let w = img.width;
          let h = img.height;
          if (w > maxDimension || h > maxDimension) {
            if (w >= h) {
              h = Math.round((h * maxDimension) / w);
              w = maxDimension;
            } else {
              w = Math.round((w * maxDimension) / h);
              h = maxDimension;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(ev.target.result);
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(blob);
  });
}

/**
 * Mengunggah foto LJK ke folder terstruktur Cloudinary:
 * sas_2026/kelas/<kelas>/ljk_<sisi>_<namaSiswa>.jpg
 */
export async function uploadSasLjkStructured({ fileOrUrl, kelas, namaSiswa, sisi = 'depan' }) {
  if (!fileOrUrl || !namaSiswa) {
    throw new Error('File gambar dan nama siswa wajib tersedia untuk unggah terstruktur.');
  }

  const dataUrl = await prepareLjkJpegDataUrl(fileOrUrl, 1500, 0.84);

  const response = await fetch('/api/sas/upload-ljk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image: dataUrl,
      kelas: kelas || 'umum',
      namaSiswa,
      sisi,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.status === 'error') {
    throw new Error(data.error || `Gagal unggah ke Cloudinary (Status: ${response.status})`);
  }

  return data; // { url, public_id, folder, filename }
}
