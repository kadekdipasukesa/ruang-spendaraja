// Shared Gemini prompt builder & score sanitizer for LJK SAS 2026

const STRICT_ESSAY_RUBRIC = `
STANDARISASI PENILAIAN ESAI KETAT (SKALA INTEGER 0 SAMPAI 10 PER NOMOR):
Setiap nomor esai (1 s.d. 5) WAJIB dinilai secara ketat berdasarkan kelengkapan komponen jawaban yang benar-benar tertulis di kertas siswa.
ATURAN ANTI-BERMURAH-HATI:
- DILARANG memberikan skor 10 jika siswa hanya menjawab sebagian pertanyaan, melewatkan bagian kedua pertanyaan, atau tidak lengkap!
- Jika jawaban kosong / tidak ada tulisan untuk nomor tersebut: WAJIB beri skor 0 dan catatan "❌ Siswa tidak menuliskan jawaban untuk soal ini.".
- Jika ada tulisan tetapi salah total / tidak nyambung: beri skor 0 atau 1.

RINCIAN SOAL, KUNCI JAWABAN RESMI & BOBOT KOMPONEN (SKALA 0-10 PER NOMOR - INFORMATIKA KELAS 7):

1. Soal 1 — Pemotongan Kayu Kibo & Koko (Max 10 pt):
   Soal Resmi: "Kibo memiliki beberapa batang kayu yang panjangnya 10 cm per batang. Koko meminta bantuan Kibo untuk menyediakan potongan kayu berukuran 4 cm sebanyak 5 buah dan berukuran 3 cm sebanyak 5 buah. Berapakah jumlah minimal batang kayu 10 cm yang harus dipotong oleh Kibo agar semua kebutuhan Koko terpenuhi? Tuliskan cara pembagian potongannya!"
   Kunci Jawaban Resmi:
   - Kebutuhan total: 5 potong 4 cm (20 cm) + 5 potong 3 cm (15 cm) = 35 cm.
   - Cara pembagian optimal per batang 10 cm:
     * Batang 1: 4 cm + 3 cm + 3 cm = 10 cm (sisa 0 cm)
     * Batang 2: 4 cm + 3 cm + 3 cm = 10 cm (sisa 0 cm)
     * Batang 3: 4 cm + 4 cm = 8 cm (sisa 2 cm)
     * Batang 4: 4 cm + 3 cm = 7 cm (sisa 3 cm)
   - Kesimpulan: Jumlah minimal batang kayu 10 cm = 4 batang.
   Penilaian Skala 0-10:
   - Menjawab jumlah minimal "4 batang" dengan tepat: 3 pt (jika jawab salah, misal 5 batang tanpa pembagian optimal: maksimal 2 pt).
   - Menghitung total kebutuhan (20 cm + 15 cm = 35 cm): 2 pt.
   - Menuliskan cara pembagian potongan optimal ke-4 batang kayu dengan benar: 5 pt (parsial jika hanya sebagian batang benar).
   - ATURAN: Jika siswa hanya tulis "4 batang" tanpa menuliskan cara pembagian potongannya, skor MAKSIMAL adalah 4 pt!

2. Soal 2 — Pengelompokan 6 Perangkat Keras Input, Process, Output (Max 10 pt):
   Soal Resmi: "Kelompokkanlah 6 perangkat keras (hardware) berikut ke dalam kategori Peranti Masukan (Input), Peranti Pemroses (Process), atau Peranti Keluaran (Output) dengan tepat: Keyboard, Monitor, Processor (CPU), Mouse, Printer, dan Memori RAM!"
   Kunci Jawaban Resmi:
   - Peranti Masukan (Input Device): Keyboard dan Mouse (2 item).
   - Peranti Pemroses (Process Device): Processor (CPU) dan Memori RAM (2 item).
   - Peranti Keluaran (Output Device): Monitor dan Printer (2 item).
   Penilaian Skala 0-10:
   - Ada 6 item perangkat keras. Tiap item benar dikelompokkan bernilai ~1.67 pt:
     * 6 item benar = 10 pt
     * 5 item benar = 8 pt
     * 4 item benar = 7 pt
     * 3 item benar = 5 pt
     * 2 item benar = 3 pt
     * 1 item benar = 2 pt

3. Soal 3 — Kode ASCII 'Z' & Biner 8-Bit (Max 10 pt):
   Soal Resmi: "Dalam standar kode karakter ASCII, huruf kapital 'A' memiliki nilai desimal 65, 'B' = 66, 'C' = 67, 'D' = 68, dan 'E' = 69. Apabila seorang siswa menekan tombol huruf 'Z' pada keyboard, tuliskan kode bilangan biner 8-bit yang dikirimkan ke komputer beserta langkah perhitungannya!"
   Kunci Jawaban Resmi:
   - Desimal ASCII huruf 'Z' (urutan ke-26): 65 + 25 = 90.
   - Langkah konversi desimal 90 ke biner 8-bit:
     * Bobot tempat (128,64,32,16,8,4,2,1): 90 = 64 + 16 + 8 + 2 -> 0, 1, 0, 1, 1, 0, 1, 0; ATAU
     * Pembagian berulang 2: 90:2=45 s 0; 45:2=22 s 1; 22:2=11 s 0; 11:2=5 s 1; 5:2=2 s 1; 2:2=1 s 0; 1:2=0 s 1 -> dibaca dari bawah 1011010, ditambah 0 di depan menjadi 8-bit: 01011010.
   - Kesimpulan akhir: Kode biner 8-bit = 01011010.
   Penilaian Skala 0-10:
   - Nilai desimal 'Z' = 90: 2.5 pt (dibulatkan 3 pt jika hanya ini yang dijawab).
   - Langkah perhitungan konversi (bobot tempat / pembagian 2 berulang): 5 pt.
   - Kesimpulan kode biner 8-bit tepat (01011010): 2.5 pt (jika 7-bit 1011010 tanpa 0 di depan: potong 1 pt).
   - ATURAN KERAS SOAL 3: Jika siswa HANYA menulis "Z = 90" tanpa biner dan langkahnya, skor WAJIB 3 pt (DILARANG memberi 10!). Jika menulis 90 dan 01011010 tanpa langkah hitung: beri 6 pt.

4. Soal 4 — Jenis Isi Berkas & Nama Aplikasi (Max 10 pt):
   Soal Resmi: "Sebutkan jenis isi berkas dan nama program aplikasi yang tepat untuk membuka keempat berkas: (1) Laporan_Cerpen.docx, (2) Tabel_Kas_Kelas.xlsx, (3) Foto_Upacara.jpg, dan (4) Slide_Presentasi.pptx!"
   Kunci Jawaban Resmi:
   - (1) Laporan_Cerpen.docx : Berkas dokumen teks / pengolah kata -> Microsoft Word / Google Docs
   - (2) Tabel_Kas_Kelas.xlsx : Berkas lembar kerja / tabel / pengolah angka -> Microsoft Excel / Google Sheets
   - (3) Foto_Upacara.jpg : Berkas citra / gambar digital -> Photos / Paint / Adobe Photoshop / Galeri
   - (4) Slide_Presentasi.pptx : Berkas tayangan salindia / presentasi -> Microsoft PowerPoint / Google Slides
   Penilaian Skala 0-10:
   - Ada 4 berkas, masing-masing 2.5 pt (1.25 pt untuk jenis isi berkas + 1.25 pt untuk nama aplikasi tepat).
   - Jika menjawab jenis isi + aplikasi lengkap untuk 4 berkas = 10 pt.
   - Jika HANYA menjawab nama aplikasinya SAJA tanpa menjelaskan jenis isi berkas (untuk 4 nomor): beri maksimal 5 pt!

5. Soal 5 — Komponen Memori Penuh & Solusi Kasus Made (Max 10 pt):
   Soal Resmi: "Made mengetik dokumen sembari membuka 15 tab browser, memutar musik, dan mengedit video bersamaan sehingga komputer lambat/hang. Komponen memori apakah yang mengalami beban penuh, dan apa tindakan paling tepat yang harus dilakukan Made?"
   Kunci Jawaban Resmi:
   - Komponen memori penuh: Memori utama / RAM (Random Access Memory), karena menyimpan data/instruksi sementara dari seluruh program yang sedang dibuka bersamaan.
   - Tindakan paling tepat: Menutup sebagian tab browser & aplikasi yang tidak digunakan agar kapasitas RAM kembali lega, atau menghentikan program macet melalui Task Manager (End Task).
   Penilaian Skala 0-10:
   - Menyebutkan RAM + alasan fungsi sementara (5 pt) [jika hanya tulis "RAM" tanpa alasan: 4 pt].
   - Menyebutkan tindakan tepat menutup tab/aplikasi tidak terpakai atau Task Manager (5 pt).
   - Jika hanya menjawab satu bagian (RAM saja tanpa solusi, atau solusi saja tanpa RAM): Maksimal 5 pt.

TUGAS KOMENTAR / CATATAN GURU (WAJIB EMOTIKON):
Untuk setiap nomor esai (1 s.d. 5), berikan "catatan_essay" berupa 1 KALIMAT SINGKAT yang jujur, objektif, menjelaskan alasan mengapa nilai tersebut diberikan (sebutkan kekurangan jika kurang dari 10), dan WAJIB menyertakan emotikon yang sesuai (✨ untuk 9-10, 💡/👍 untuk 6-8, ⚠️ untuk 1-5, ❌ untuk 0).
`;

export function buildLjkPrompt(mode = 'lengkap', essayAnswers = null) {
  if (mode === 'pg_saja') {
    return `
Kamu adalah sistem Computer Vision Pemeriksa Lembar Jawaban Ujian (LJK) SMP Negeri 2 Singaraja.
Tugasmu HANYA membaca Identitas dan 50 Jawaban Pilihan Ganda (A/B/C/D) pada foto LJK depan ini dengan presisi tinggi (ABAIKAN bagian esai).

STRUKTUR FISIK LEMBAR JAWABAN (LJK):
1. HEADER IDENTITAS (Bagian Atas): MATA PELAJARAN, KELAS, NAMA, NO. ABSEN.
2. BAGIAN I. PILIHAN GANDA (50 Butir Soal dalam 3 Kolom):
   - KOLOM 1: Nomor 1 s.d. 17 | KOLOM 2: Nomor 18 s.d. 34 | KOLOM 3: Nomor 35 s.d. 50.

PEDOMAN DETEKSI TANDA & KOREKSI:
1. Tanda silang (X) atau garis miring (/ atau \\) tunggal adalah jawaban SAH.
2. Jika ada lebih dari satu huruf dicoret: huruf yang dicoret mendatar tebal (= / coretan pembatalan) dianggap DIBATALKAN, dan huruf bertanda silang/miring bersih dianggap JAWABAN SAH AKHIR.
3. Jika dua huruf bertanda bersih tanpa pembatalan atau benar-benar kosong, isi "".

FORMAT OUTPUT WAJIB JSON MURNI:
{
  "identitas": {
    "mata_pelajaran": "string",
    "kelas": "string",
    "nama": "string",
    "no_absen": "string"
  },
  "jawaban_pilihan_ganda": {
    "1": "A/B/C/D",
    ... sampai nomor "50"
  },
  "tabel_koordinat": {
    "top": 18.4,
    "left": 5.1,
    "width": 89.8,
    "height": 55.2
  }
}
`;
  }

  if (mode === 'esai_saja') {
    const hasProvidedText = essayAnswers && Object.values(essayAnswers).some((v) => String(v || '').trim().length > 0);
    if (hasProvidedText) {
      return `
Kamu adalah Guru Pemeriksa Ujian Informatika Kelas 7 SMP Negeri 2 Singaraja.
Berikut adalah transkrip jawaban ESAI (Nomor 1 s.d. 5) milik seorang siswa:
${JSON.stringify(essayAnswers, null, 2)}

TUGAS UTAMA:
Nilai kelima jawaban esai siswa di atas secara objektif dan ketat (skala 0-10 per nomor) menggunakan rubrik resmi di bawah, lalu berikan "catatan_essay" 1 kalimat singkat alasan nilai beserta emotikon.

${STRICT_ESSAY_RUBRIC}

FORMAT OUTPUT WAJIB JSON MURNI TANPA KATA PENGANTAR:
{
  "jawaban_essay": ${JSON.stringify(essayAnswers)},
  "rekomendasi_skor_essay": {
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0
  },
  "catatan_essay": {
    "1": "<1 kalimat alasan penilaian + emotikon>",
    "2": "<1 kalimat alasan penilaian + emotikon>",
    "3": "<1 kalimat alasan penilaian + emotikon>",
    "4": "<1 kalimat alasan penilaian + emotikon>",
    "5": "<1 kalimat alasan penilaian + emotikon>"
  },
  "catatan_guru": "[Soal 1] ...\\n[Soal 2] ...\\n[Soal 3] ...\\n[Soal 4] ...\\n[Soal 5] ..."
}
`;
    }

    return `
Kamu adalah sistem Computer Vision Pemeriksa Esai SMP Negeri 2 Singaraja.
Tugasmu HANYA membaca bagian II. ESSAY (Nomor 1 s.d. 5) di bagian bawah foto LJK ini, menuliskan transkrip persisnya, serta memberikan skor (0-10) dan catatan guru 1 kalimat beremotikon (ABAIKAN tabel Pilihan Ganda).

${STRICT_ESSAY_RUBRIC}

FORMAT OUTPUT WAJIB JSON MURNI TANPA KATA PENGANTAR:
{
  "jawaban_essay": {
    "1": "<transkrip persis tulisan tangan siswa no 1, atau '' jika kosong>",
    "2": "<transkrip persis tulisan tangan siswa no 2, atau '' jika kosong>",
    "3": "<transkrip persis tulisan tangan siswa no 3, atau '' jika kosong>",
    "4": "<transkrip persis tulisan tangan siswa no 4, atau '' jika kosong>",
    "5": "<transkrip persis tulisan tangan siswa no 5, atau '' jika kosong>"
  },
  "rekomendasi_skor_essay": {
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0
  },
  "catatan_essay": {
    "1": "<1 kalimat singkat alasan nilai + emotikon>",
    "2": "<1 kalimat singkat alasan nilai + emotikon>",
    "3": "<1 kalimat singkat alasan nilai + emotikon>",
    "4": "<1 kalimat singkat alasan nilai + emotikon>",
    "5": "<1 kalimat singkat alasan nilai + emotikon>"
  }
}
`;
  }

  if (mode === 'esai_belakang') {
    return `
Kamu adalah sistem Computer Vision Pemeriksa Lembar Jawaban Ujian SMP Negeri 2 Singaraja.
Gambar ini adalah HALAMAN BELAKANG (tampak belakang) lembar jawaban fisik siswa.
Siswa menggunakan halaman belakang ini untuk melanjutkan menulis jawaban soal ESSAY (biasanya nomor 3, 4, 5 atau nomor 1 s.d. 5).

TUGAS UTAMA:
1. Teliti seluruh tulisan tangan siswa pada gambar halaman belakang ini.
2. Identifikasi nomor butir esai yang ditulis (misal: "1", "2", "3", "4", "5" atau kelanjutan kalimat esai).
3. Transkripsikan isi teks tulisan tangan siswa untuk setiap nomor esai yang ditemukan secara utuh dan cermat. Kosongkan ("") untuk nomor yang tidak ada di halaman belakang ini.
4. Evaluasi dan beri skor hanya untuk nomor yang ditemukan secara KETAT menggunakan rubrik di bawah (untuk nomor yang tidak ditemukan di halaman belakang ini, isi skor 0 dan catatan "").

${STRICT_ESSAY_RUBRIC}

FORMAT OUTPUT WAJIB JSON MURNI TANPA KATA PENGANTAR:
{
  "jawaban_essay": {
    "1": "<transkrip nomor 1 jika ada, selain itu string kosong>",
    "2": "<transkrip nomor 2 jika ada, selain itu string kosong>",
    "3": "<transkrip nomor 3 jika ada, selain itu string kosong>",
    "4": "<transkrip nomor 4 jika ada, selain itu string kosong>",
    "5": "<transkrip nomor 5 jika ada, selain itu string kosong>"
  },
  "rekomendasi_skor_essay": {
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0
  },
  "catatan_essay": {
    "1": "<1 kalimat alasan penilaian + emotikon, atau kosong jika tidak ada di gambar ini>",
    "2": "<1 kalimat alasan penilaian + emotikon, atau kosong jika tidak ada di gambar ini>",
    "3": "<1 kalimat alasan penilaian + emotikon, atau kosong jika tidak ada di gambar ini>",
    "4": "<1 kalimat alasan penilaian + emotikon, atau kosong jika tidak ada di gambar ini>",
    "5": "<1 kalimat alasan penilaian + emotikon, atau kosong jika tidak ada di gambar ini>"
  }
}
`;
  }

  return `
Kamu adalah sistem Computer Vision dan Penilai Lembar Jawaban Komputer (LJK) resmi Ujian Sumatif Akhir Semester (SAS) SMP Negeri 2 Singaraja.
Tugasmu adalah menganalisis gambar lembar jawaban fisik siswa dengan sangat cermat, cepat, dan objektif.

STRUKTUR FISIK LEMBAR JAWABAN (LJK):
1. HEADER IDENTITAS (Bagian Atas):
   - MATA PELAJARAN (kiri atas)
   - KELAS (kiri bawah)
   - NAMA (kanan atas)
   - NO. ABSEN (kanan bawah)

2. BAGIAN I. PILIHAN GANDA (50 Butir Soal dalam 3 Kolom Berpagar Tabel):
   - KOLOM 1: Nomor 1 sampai 17 (Opsi A, B, C, D) [17 baris]
   - KOLOM 2: Nomor 18 sampai 34 (Opsi A, B, C, D) [17 baris]
   - KOLOM 3: Nomor 35 sampai 50 (Opsi A, B, C, D) [16 baris]

3. BAGIAN II. ESSAY:
   - Terdapat 5 nomor bergaris (Nomor 1 s.d. 5). Transkripsikan teks tulisan tangan siswa APA ADANYA, jangan ditambah-tambahi atau dikarang!

PEDOMAN DETEKSI TANDA & KOREKSI SISWA:
1. TANDA VALID: Siswa dapat menandai pilihan sah dengan tanda silang (X) ATAU garis diagonal miring (/ atau \\). Keduanya adalah pilihan yang SAH.
2. ATURAN PEMBATALAN / KOREKSI KESALAHAN:
   Jika sebuah nomor memiliki coretan di lebih dari satu pilihan:
   - Huruf yang dicoret berkali-kali, dicoret tebal horizontal mendatar (seperti = atau coretan garis tebal di atas huruf) berarti siswa MEMBATALKAN pilihan tersebut karena salah.
   - Huruf yang diberi tanda silang (X) atau slash (/) bersih tunggal adalah JAWABAN SAH AKHIR siswa.
   - Catat kasus pembatalan ke dalam array "koreksi_terdeteksi".
   - Jika siswa menandai dua huruf secara bersih tanpa pembatalan, nyatakan null.

${STRICT_ESSAY_RUBRIC}

FORMAT OUTPUT WAJIB JSON MURNI TANPA KATA PENGANTAR:
{
  "identitas": {
    "mata_pelajaran": "string",
    "kelas": "string",
    "nama": "string",
    "no_absen": "string"
  },
  "jawaban_pilihan_ganda": {
    "1": "A/B/C/D",
    ... sampai nomor "50"
  },
  "koreksi_terdeteksi": [
    { "nomor": 43, "dibatalkan": "A", "jawaban_akhir": "D", "catatan": "Opsi A dicoret tebal pembatalan, memilih D" }
  ],
  "jawaban_essay": {
    "1": "<transkrip persis tulisan tangan siswa no 1, atau '' jika kosong>",
    "2": "<transkrip persis tulisan tangan siswa no 2, atau '' jika kosong>",
    "3": "<transkrip persis tulisan tangan siswa no 3, atau '' jika kosong>",
    "4": "<transkrip persis tulisan tangan siswa no 4, atau '' jika kosong>",
    "5": "<transkrip persis tulisan tangan siswa no 5, atau '' jika kosong>"
  },
  "rekomendasi_skor_essay": {
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0
  },
  "catatan_essay": {
    "1": "<1 kalimat singkat alasan nilai sesuai kelengkapan jawaban + emotikon>",
    "2": "<1 kalimat singkat alasan nilai sesuai kelengkapan jawaban + emotikon>",
    "3": "<1 kalimat singkat alasan nilai sesuai kelengkapan jawaban + emotikon>",
    "4": "<1 kalimat singkat alasan nilai sesuai kelengkapan jawaban + emotikon>",
    "5": "<1 kalimat singkat alasan nilai sesuai kelengkapan jawaban + emotikon>"
  },
  "tabel_koordinat": {
    "top": 18.4,
    "left": 5.1,
    "width": 89.8,
    "height": 55.2
  }
}
`;
}

/**
 * Validasi & sanitasi skor esai hasil AI agar konsisten dengan transkrip tulisan tangan
 * dan bebas dari bias nilai 10 untuk jawaban kosong atau parsial.
 */
export function sanitizeLjkResult(rawParsed, mode = 'lengkap', inputEssayAnswers = null) {
  let parsed = Array.isArray(rawParsed) ? rawParsed[0] : rawParsed;
  if (!parsed || typeof parsed !== 'object') return parsed;

  // Mode PG saja tidak mengevaluasi esai
  if (mode === 'pg_saja') {
    return parsed;
  }

  const jawabanEssay = parsed.jawaban_essay || inputEssayAnswers || {};
  const skorEssay = parsed.rekomendasi_skor_essay || {};
  const catatanEssay = parsed.catatan_essay || {};
  const isBelakang = mode === 'esai_belakang';

  for (let i = 1; i <= 5; i++) {
    const no = String(i);
    const teks = String(jawabanEssay[no] || '').trim();

    // 1. Jika transkrip esai kosong atau hanya strip, paksa skor 0
    if (!teks || teks === '-' || teks === '""' || teks.toLowerCase() === 'kosong') {
      skorEssay[no] = 0;
      if (isBelakang) {
        // Jangan timpa catatan lembar depan untuk nomor yang tidak ditulis di halaman belakang
        catatanEssay[no] = '';
      } else if (!catatanEssay[no] || (!catatanEssay[no].includes('kosong') && !catatanEssay[no].includes('tidak'))) {
        catatanEssay[no] = '❌ Siswa belum menuliskan jawaban untuk nomor ini.';
      }
      continue;
    }

    // Clamp skor ke rentang 0-10 bulat
    let rawScore = Number(skorEssay[no]);
    if (Number.isNaN(rawScore)) rawScore = 0;
    rawScore = Math.max(0, Math.min(10, Math.round(rawScore)));

    // 2. Pengaman khusus Soal 3 Informatika (ASCII 'Z' = 90 & Biner 8-bit = 01011010)
    // Jika mapel adalah Informatika/TIK/kosong dan siswa hanya menulis desimal (misal "Z = 90")
    // tanpa deretan bit biner sama sekali (>=5 digit 0/1), pastikan skor tidak pernah melewati 4 poin.
    const mapelRaw = String(parsed?.identitas?.mata_pelajaran || '').toLowerCase();
    const isInformatika = !mapelRaw || mapelRaw.includes('informatika') || mapelRaw.includes('tik');
    if (no === '3' && isInformatika) {
      const hasBinarySequence = /[01]{5,8}/.test(teks.replace(/\s+/g, ''));
      if (!hasBinarySequence && rawScore > 4) {
        rawScore = 3;
        catatanEssay[no] = '⚠️ Kode desimal 90 sudah benar, tetapi representasi biner 8-bit belum dijawab.';
      }
    }

    skorEssay[no] = rawScore;
  }

  // Susun ulang catatan_guru gabungan yang sinkron dengan skor terbaru
  const lines = [];
  for (let i = 1; i <= 5; i++) {
    const no = String(i);
    if (catatanEssay[no]) {
      lines.push(`[Soal ${no}] ${catatanEssay[no]} (Skor: ${skorEssay[no]}/10)`);
    }
  }

  parsed.rekomendasi_skor_essay = skorEssay;
  parsed.catatan_essay = catatanEssay;
  if (lines.length > 0) {
    parsed.catatan_guru = lines.join('\n');
  }

  return parsed;
}

// Daftar model Vision Gemini Free Tier yang terverifikasi aktif & cepat
export const GEMINI_LJK_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-3.5-flash',
  'gemini-3.7-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest'
];

// Daftar model Vision Flash di RelayRouter (terverifikasi dari /v1beta/models, hemat saldo)
export const RELAYROUTER_LJK_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.7-flash'
];

// Cooldown sementara per slot (provider:keyTag:model)
const slotCooldownUntil = new Map();

export function collectFreeGeminiKeys(env = {}) {
  const rawList = [];
  if (env.GEMINI_API_KEYS) {
    rawList.push(...String(env.GEMINI_API_KEYS).split(','));
  }
  if (env.GEMINI_API_KEY) rawList.push(env.GEMINI_API_KEY);
  for (let i = 1; i <= 6; i++) {
    if (env[`GEMINI_API_KEY_${i}`]) rawList.push(env[`GEMINI_API_KEY_${i}`]);
  }
  return Array.from(
    new Set(rawList.map((k) => String(k || '').trim()).filter((k) => k && !k.startsWith('#')))
  );
}

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error(`Timeout (${ms / 1000}s) pada ${label}`)), ms);
    promise.then(
      (val) => { clearTimeout(id); resolve(val); },
      (err) => { clearTimeout(id); reject(err); }
    );
  });
}

function isValidLjkJson(text) {
  try {
    const raw = JSON.parse(text);
    const obj = Array.isArray(raw) ? raw[0] : raw;
    return Boolean(
      obj &&
      typeof obj === 'object' &&
      (obj.jawaban_pilihan_ganda || obj.jawaban_essay || obj.rekomendasi_skor_essay || obj.identitas)
    );
  } catch {
    return false;
  }
}

async function callRelayRouterGenerateContent({ apiKey, baseUrl = 'https://api.relayrouter.ai/v1beta', modelName, contents, useThinkingConfig = true }) {
  const cleanBase = String(baseUrl).replace(/\/+$/, '');
  const url = `${cleanBase}/models/${encodeURIComponent(modelName)}:generateContent`;

  const generationConfig = {
    responseMimeType: 'application/json',
    temperature: 0.1,
  };
  if (useThinkingConfig) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 24000);
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({ contents, generationConfig }),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(JSON.stringify(data?.error || data || { code: resp.status }));
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) {
      throw new Error('RelayRouter mengembalikan respons teks kosong.');
    }
    return { text };
  } finally {
    clearTimeout(tid);
  }
}

/**
 * Eksekusi pemindaian LJK mendukung:
 * - provider: 'free' (rotasi Multi-Key Google Free Tier x Multi-Model)
 * - provider: 'relayrouter' (langsung API RelayRouter berbayar On-Demand)
 * - provider: 'hybrid' (coba seluruh Key Google Free Tier dulu, otomatis pindah ke RelayRouter jika habis)
 */
export async function generateLjkWithFallback({
  GoogleGenAIClass,
  ai, // opsional fallback kompatibel mundur jika dipanggil versi lama
  env = {},
  imageBase64 = null,
  mimeType,
  promptText,
  customModel,
  provider = 'free',
  logger = console
}) {
  const parts = [];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: mimeType || 'image/jpeg',
        data: imageBase64,
      },
    });
  }
  parts.push({ text: promptText });
  const contents = [{ role: 'user', parts }];

  // Bangun daftar antrean slot (provider + key + model)
  const slots = [];
  const freeKeys = collectFreeGeminiKeys(env);
  const freeModels = Array.from(new Set([customModel, ...GEMINI_LJK_MODELS].filter(Boolean)));
  const relayKey = String(env.RELAYROUTER_API_KEY || '').trim();
  const relayBaseUrl = env.RELAYROUTER_BASE_URL || 'https://api.relayrouter.ai/v1beta';
  const relayModels = Array.from(new Set([customModel, ...RELAYROUTER_LJK_MODELS].filter(Boolean)));

  const pushFreeSlots = () => {
    if (freeKeys.length > 0 && GoogleGenAIClass) {
      // Urutkan per model tercepat dulu, merata ke seluruh akun Free Tier (misal M1:K1..K4, lalu M2:K1..K4)
      for (const modelName of freeModels) {
        freeKeys.forEach((key, idx) => {
          slots.push({
            slotId: `free:k${idx + 1}:${modelName}`,
            provider: 'free',
            keyLabel: `Gratis Akun #${idx + 1}`,
            apiKey: key,
            modelName,
          });
        });
      }
    } else if (ai) {
      for (const modelName of freeModels) {
        slots.push({
          slotId: `free:default:${modelName}`,
          provider: 'free',
          keyLabel: 'Gratis Default',
          aiInstance: ai,
          modelName,
        });
      }
    }
  };

  const pushRelaySlots = () => {
    if (!relayKey) return;
    for (const modelName of relayModels) {
      slots.push({
        slotId: `relayrouter:${modelName}`,
        provider: 'relayrouter',
        keyLabel: 'RelayRouter (Berbayar)',
        apiKey: relayKey,
        baseUrl: relayBaseUrl,
        modelName,
      });
    }
  };

  if (provider === 'relayrouter') {
    pushRelaySlots();
    if (slots.length === 0) {
      throw new Error('RELAYROUTER_API_KEY belum dikonfigurasi di .env!');
    }
  } else if (provider === 'hybrid') {
    pushFreeSlots();
    pushRelaySlots();
  } else {
    pushFreeSlots();
  }

  if (slots.length === 0) {
    throw new Error('Tidak ada API Key Gemini atau RelayRouter yang aktif di server.');
  }

  const now = Date.now();
  const activeSlots = slots.filter((s) => (slotCooldownUntil.get(s.slotId) || 0) <= now);
  const runOrder = activeSlots.length > 0 ? activeSlots : slots;

  let responseText = null;
  let usedModel = null;
  let usedProvider = null;
  let usedKeyLabel = null;
  const failures = [];

  for (const slot of runOrder) {
    const invokeSlot = async (useThinkingConfig = true) => {
      if (slot.provider === 'relayrouter') {
        return callRelayRouterGenerateContent({
          apiKey: slot.apiKey,
          baseUrl: slot.baseUrl,
          modelName: slot.modelName,
          contents,
          useThinkingConfig,
        });
      }
      const client = slot.aiInstance || new GoogleGenAIClass({ apiKey: slot.apiKey });
      const config = {
        responseMimeType: 'application/json',
        temperature: 0.1,
      };
      if (useThinkingConfig) {
        config.thinkingConfig = { thinkingBudget: 0 };
      }
      return withTimeout(
        client.models.generateContent({
          model: slot.modelName,
          contents,
          config,
        }),
        22000,
        `${slot.keyLabel}/${slot.modelName}`
      );
    };

    try {
      logger.log(`⏳ [LJK] Mencoba ${slot.keyLabel} -> ${slot.modelName}...`);
      const response = await invokeSlot(true);

      if (response?.text && isValidLjkJson(response.text)) {
        responseText = response.text;
        usedModel = slot.modelName;
        usedProvider = slot.provider;
        usedKeyLabel = slot.keyLabel;
        break;
      } else if (response?.text) {
        logger.warn(`⚠️ [LJK] ${slot.keyLabel}/${slot.modelName} JSON tidak lengkap, pindah slot...`);
        failures.push({ slot: slot.slotId, message: 'Format JSON hasil ekstraksi tidak lengkap' });
      }
    } catch (err) {
      const msg = String(err?.message || err || '');

      if (msg.includes('thinking') || msg.includes('thinkingBudget')) {
        try {
          const retryRes = await invokeSlot(false);
          if (retryRes?.text && isValidLjkJson(retryRes.text)) {
            responseText = retryRes.text;
            usedModel = slot.modelName;
            usedProvider = slot.provider;
            usedKeyLabel = slot.keyLabel;
            break;
          }
        } catch (retryErr) {
          failures.push({ slot: slot.slotId, message: String(retryErr?.message || retryErr) });
          continue;
        }
      }

      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('Quota exceeded')) {
        slotCooldownUntil.set(slot.slotId, Date.now() + 5 * 60 * 1000);
      } else if (msg.includes('503') || msg.includes('UNAVAILABLE')) {
        slotCooldownUntil.set(slot.slotId, Date.now() + 60 * 1000);
      } else if (msg.includes('404') || msg.includes('NOT_FOUND')) {
        slotCooldownUntil.set(slot.slotId, Date.now() + 24 * 60 * 60 * 1000);
      } else if (msg.includes('401') || msg.includes('403') || msg.includes('insufficient') || msg.includes('balance')) {
        slotCooldownUntil.set(slot.slotId, Date.now() + 10 * 60 * 1000);
      }

      logger.warn(`⚠️ [LJK] ${slot.keyLabel}/${slot.modelName} gagal: ${msg.slice(0, 120)}...`);
      failures.push({ slot: slot.slotId, message: msg });
    }
  }

  if (!responseText) {
    const allQuota = failures.length > 0 && failures.every((f) => f.message.includes('429') || f.message.includes('RESOURCE_EXHAUSTED'));
    if (allQuota) {
      throw new Error(
        provider === 'free'
          ? 'Kuota seluruh 4 API Key Google Free Tier habis (429). Silakan ganti mode ke RelayRouter (Berbayar) atau coba lagi nanti.'
          : 'Kuota semua API Key dan RelayRouter sedang habis (429).'
      );
    }
    const firstNon404 = failures.find((f) => !f.message.includes('404') && !f.message.includes('NOT_FOUND'));
    throw new Error(firstNon404?.message || failures[0]?.message || 'Semua model AI gagal merespons.');
  }

  return { responseText, usedModel, usedProvider, usedKeyLabel };
}
