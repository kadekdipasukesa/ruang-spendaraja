// src/lib/geminiService.js

/**
 * Fallback pembacaan base64 langsung dari FileReader
 */
const directFileReaderBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = reader.result;
      if (typeof res === 'string') {
        resolve(res.split(',')[1] || res);
      } else {
        reject(new Error('Gagal membaca data file sebagai base64 string'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Resolusi sumber gambar (File, Blob, atau URL Cloudinary / Blob URL) menjadi Blob siap kompres.
 */
const resolveImageBlob = async (source) => {
  if (!source) return null;
  if (source instanceof Blob) return source;
  if (typeof source === 'string') {
    const resp = await fetch(source);
    if (!resp.ok) throw new Error('Gagal memuat gambar LJK dari tautan Cloudinary.');
    return await resp.blob();
  }
  return null;
};

/**
 * Mengompresi file/URL gambar di client-side menggunakan HTML5 Canvas
 * Mengurangi ukuran gambar 10-20MB menjadi ~250-450KB agar transfer kilat dan Gemini super cepat
 * Dilengkapi proteksi timeout 2.5 detik agar tidak pernah macet/hang
 */
const compressImageForAI = async (source, maxDimension = 1600, quality = 0.85) => {
  const file = await resolveImageBlob(source);
  if (typeof window === 'undefined' || !file || !(file instanceof Blob)) {
    return directFileReaderBase64(file);
  }

  return new Promise((resolve) => {
    let isSettled = false;

    // Timeout safety 2.5 detik: jika canvas/img macet, langsung fallback ke FileReader
    const fallbackTimer = setTimeout(async () => {
      if (!isSettled) {
        isSettled = true;
        console.warn('⚠️ [COMPRESS] Canvas kompresi timeout >2.5s, beralih ke FileReader langsung...');
        try {
          const directB64 = await directFileReaderBase64(file);
          resolve(directB64);
        } catch {
          resolve('');
        }
      }
    }, 2500);

    try {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        if (isSettled) return;
        isSettled = true;
        clearTimeout(fallbackTimer);
        URL.revokeObjectURL(objectUrl);

        try {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          const base64 = dataUrl.split(',')[1];
          resolve(base64);
        } catch (e) {
          console.warn('⚠️ [COMPRESS] Gagal draw image ke canvas:', e);
          directFileReaderBase64(file).then(resolve).catch(() => resolve(''));
        }
      };

      img.onerror = () => {
        if (isSettled) return;
        isSettled = true;
        clearTimeout(fallbackTimer);
        URL.revokeObjectURL(objectUrl);
        directFileReaderBase64(file).then(resolve).catch(() => resolve(''));
      };

      img.src = objectUrl;
    } catch {
      clearTimeout(fallbackTimer);
      directFileReaderBase64(file).then(resolve).catch(() => resolve(''));
    }
  });
};

export const analyzeLJKWithGemini = async (imageSource, mode = 'lengkap', essayAnswers = null, provider = 'free') => {
  console.log(`=== 🔍 [GEMINI SERVICE] Memproses LJK (Provider: ${provider}, Mode: ${mode}) ke /api/gemini/analyze-ljk ===`);

  try {
    const startTime = Date.now();
    let imageBase64 = null;
    if (imageSource) {
      imageBase64 = await compressImageForAI(imageSource);
      console.log(`⚡ [GEMINI SERVICE] Gambar siap (~${Math.round(imageBase64.length / 1024)} KB) dalam ${Date.now() - startTime}ms`);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

    const response = await fetch('/api/gemini/analyze-ljk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        imageBase64,
        mimeType: 'image/jpeg',
        mode,
        essayAnswers,
        provider,
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error || `Server error (Status: ${response.status})`);
    }

    const data = await response.json();
    console.log(`📥 [GEMINI SERVICE] Hasil ekstraksi LJK selesai dalam ${(Date.now() - startTime) / 1000}s:`, data);
    return data;
  } catch (error) {
    console.error("❌ [GEMINI SERVICE ERROR] Gagal mengekstraksi LJK:", error);
    if (error.name === 'AbortError') {
      throw new Error('Proses analisis LJK melebihi batas waktu (60 detik). Silakan coba lagi dengan foto yang lebih terang/jelas.');
    }
    throw error;
  }
};

/**
 * Penilaian Esai On-Demand oleh AI:
 * Jika transkrip teks esai sudah ada, menilai langsung dari teks (ultra cepat).
 * Jika teks masih kosong, membaca & menilai langsung dari foto LJK.
 */
export const gradeEssayWithGemini = async ({ essayAnswers = null, imageSource = null, provider = 'free' }) => {
  const hasText =
    essayAnswers &&
    Object.values(essayAnswers).some((v) => String(v || '').trim().length > 0);

  if (hasText) {
    return analyzeLJKWithGemini(null, 'esai_saja', essayAnswers, provider);
  }
  if (imageSource) {
    return analyzeLJKWithGemini(imageSource, 'esai_saja', null, provider);
  }
  throw new Error('Silakan isi transkrip esai atau unggah foto LJK terlebih dahulu.');
};
