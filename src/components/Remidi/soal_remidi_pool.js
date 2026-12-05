/**
 * BANK SOAL RESMI REMIDI SAS GANJIL INFORMATIKA KELAS VII (TP 2026/2027)
 * SMP NEGERI 2 SINGARAJA
 *
 * Sumber Resmi: SOAL_SUMATIF_INFORMATIKA_KELAS_7_GANJIL_2026-2027-v2.docx + Kunci Jawaban PDF
 * Cakupan: 50 Soal Pilihan Ganda (PG) + Gambar Resmi (No 2, 14, 15, 17, 18, 21, 27, 29, 30, 36)
 * Standar Pembahasan & Kunci Jawaban Lengkap untuk Halaman Pengumuman + CBT Remidi
 */

import imgSoal02 from './assets/soal_02.png';
import imgSoal14 from './assets/soal_14.png';
import imgSoal15 from './assets/soal_15.png';
import imgSoal17 from './assets/soal_17.jpg';
import imgSoal18 from './assets/soal_18.png';
import imgSoal21 from './assets/soal_21.jpg';
import imgSoal27 from './assets/soal_27.jpg';
import imgSoal29 from './assets/soal_29.jpg';
import imgSoal36 from './assets/soal_36.jpg';

export const SOAL_REMIDI_POOL = [
  {
    id: 'SAS_PG_01',
    nomor: 1,
    kategori: 'Berpikir Komputasional (Algoritma)',
    teks: 'Dalam berpikir komputasional, cara menyelesaikan masalah besar dan rumit dengan memecahnya menjadi beberapa bagian kecil agar lebih mudah dikerjakan disebut ....',
    gambar: null,
    opsi: ['Dekomposisi', 'Pengenalan pola', 'Abstraksi data', 'Algoritma urut'],
    kunci: 'Dekomposisi',
    kunci_huruf: 'A',
    pembahasan: 'Dekomposisi adalah memecah masalah besar dan kompleks menjadi sub-masalah kecil yang lebih sederhana dan mudah dikelola.'
  },
  {
    id: 'SAS_PG_02',
    nomor: 2,
    kategori: 'Berpikir Komputasional (Algoritma)',
    teks: 'Perhatikan gambar papan permainan Robot Manual 5x5 berikut! Robot berada di petak A1 menghadap ke Kanan (-->). Agar robot dapat mengambil Apel di petak B3, menghindari rintangan Batu, lalu berhenti di petak FINIS (D3), urutan perintah yang tepat adalah ....',
    gambar: imgSoal02,
    opsi: [
      'Maju 2 langkah -> Putar 90° kiri -> Maju 2 langkah -> Putar 90° kanan -> Maju 1 langkah',
      'Putar 90° kiri -> Maju 2 langkah -> Putar 90° kanan -> Maju 3 langkah -> Bilang Selesai',
      'Maju 1 langkah -> Putar 90° kiri -> Maju 2 langkah -> Putar 90° kanan -> Maju 2 langkah',
      'Maju 1 langkah -> Putar 90° kanan -> Maju 2 langkah -> Putar 90° kiri -> Maju 2 langkah'
    ],
    kunci: 'Maju 1 langkah -> Putar 90° kiri -> Maju 2 langkah -> Putar 90° kanan -> Maju 2 langkah',
    kunci_huruf: 'C',
    pembahasan: 'Dari A1 hadap kanan, Maju 1 ke B1 (hindari batu C1) -> Putar 90° kiri menghadap atas -> Maju 2 langkah ke B3 (ambil Apel, hindari batu B4) -> Putar 90° kanan menghadap kanan -> Maju 2 langkah ke D3 (FINIS).'
  },
  {
    id: 'SAS_PG_03',
    nomor: 3,
    kategori: 'Berpikir Komputasional (Optimasi Penjadwalan)',
    teks: 'Putu menyiapkan sarapan dengan rincian waktu: memasak nasi di rice cooker (30 menit), mencuci piring (10 menit), menggoreng telur (5 menit), dan menyeduh teh (5 menit). Jika pekerjaan lain dilakukan secara paralel sembari menunggu nasi matang di rice cooker, berapa total waktu tersingkat yang dibutuhkan?',
    gambar: null,
    opsi: ['20 menit', '30 menit', '45 menit', '50 menit'],
    kunci: '30 menit',
    kunci_huruf: 'B',
    pembahasan: 'Mencuci piring (10) + goreng telur (5) + seduh teh (5) = 20 menit, semuanya selesai di dalam durasi menunggu rice cooker (30 menit).'
  },
  {
    id: 'SAS_PG_04',
    nomor: 4,
    kategori: 'Berpikir Komputasional (Optimasi Penjadwalan)',
    teks: 'Terdapat 3 ember kosong (masing-masing berkapasitas 10 liter) dan 2 keran air. Satu keran membutuhkan waktu 4 menit untuk mengisi penuh 1 ember. Jika pengisian air boleh dibagi secara bertahap antar-ember tanpa jeda waktu, berapa waktu minimum untuk mengisi penuh ketiga ember tersebut?',
    gambar: null,
    opsi: ['12 menit', '10 menit', '8 menit', '6 menit'],
    kunci: '6 menit',
    kunci_huruf: 'D',
    pembahasan: 'Total kebutuhan air = 3 x 10 = 30 liter. Debit 1 keran = 10/4 = 2,5 L/menit; 2 keran paralel = 5 L/menit. Waktu minimum = 30 / 5 = 6 menit.'
  },
  {
    id: 'SAS_PG_05',
    nomor: 5,
    kategori: 'Berpikir Komputasional (Struktur Data List)',
    teks: 'Penyusunan data dalam bentuk daftar (list) ada yang wajib terurut dan ada yang tidak. Manakah contoh daftar di bawah ini yang isinya WAJIB disusun secara berurutan?',
    gambar: null,
    opsi: [
      'Daftar belanjaan sayur dan bumbu yang dibawa ibu ke pasar',
      'Daftar urutan langkah memasak mi instan pada bungkus kemasan',
      'Daftar perlengkapan alat tulis di dalam tas sekolah siswa',
      'Daftar koleksi lagu favorit di dalam memori telepon pintar'
    ],
    kunci: 'Daftar urutan langkah memasak mi instan pada bungkus kemasan',
    kunci_huruf: 'B',
    pembahasan: 'Langkah memasak harus mengikuti urutan sekuensial (rebus air -> masukkan mi -> tiriskan/tuang bumbu) agar hasilnya sesuai.'
  },
  {
    id: 'SAS_PG_06',
    nomor: 6,
    kategori: 'Berpikir Komputasional (Struktur Data List)',
    teks: "Dalam permainan Pesan Berantai (Linked List), Andi memegang kartu pertama berhuruf 'B' (menunjuk Citra), Budi memegang 'A' (akhir rantai), Citra memegang 'I' (menunjuk Eka), Dodi memegang 'J' (menunjuk Budi), dan Eka memegang 'A' (menunjuk Dodi). Kode apakah yang terbentuk dari rantai tersebut?",
    gambar: null,
    opsi: ['BAJAI', 'BIJAA', 'BAJIA', 'BIAJA'],
    kunci: 'BIAJA',
    kunci_huruf: 'D',
    pembahasan: "Ikuti pointer: Andi('B') -> Citra('I') -> Eka('A') -> Dodi('J') -> Budi('A') membentuk kata BIAJA."
  },
  {
    id: 'SAS_PG_07',
    nomor: 7,
    kategori: 'Berpikir Komputasional (Representasi Data)',
    teks: "Representasi data biner dianalogikan dengan pertanyaan yang hanya dijawab 'Ya' atau 'Tidak'. Manakah kalimat pertanyaan berikut yang TIDAK dapat dijawab hanya dengan 'Ya' atau 'Tidak'?",
    gambar: null,
    opsi: [
      'Apakah hari ini siswa kelas VII mengenakan seragam olahraga?',
      'Apakah ruang laboratorium komputer sedang dipakai ujian?',
      'Apa saja nama aplikasi yang terpasang di komputer sekolah?',
      'Apakah ukuran kapasitas flashdisk milik Kadek sebesar 16 GB?'
    ],
    kunci: 'Apa saja nama aplikasi yang terpasang di komputer sekolah?',
    kunci_huruf: 'C',
    pembahasan: "Pertanyaan 'Apa saja nama aplikasi...' menuntut jawaban berupa daftar nama/uraian, bukan kondisi biner Ya/Tidak."
  },
  {
    id: 'SAS_PG_08',
    nomor: 8,
    kategori: 'Berpikir Komputasional (Representasi Data)',
    teks: 'Status peminjaman 5 ruang kelas (Ruang A sampai E) dicatat dengan kode biner: angka 1 berarti ruang sedang dipakai dan angka 0 berarti ruang kosong. Arti dari kode biner 10110 secara berurutan adalah ....',
    gambar: null,
    opsi: [
      'Ruang A, C, dan D sedang dipakai, sedangkan Ruang B dan E kosong',
      'Ruang A, B, dan D sedang dipakai, sedangkan Ruang C dan E kosong',
      'Ruang B dan E sedang dipakai, sedangkan Ruang A, C, dan D kosong',
      'Ruang A, C, dan E sedang dipakai, sedangkan Ruang B dan D kosong'
    ],
    kunci: 'Ruang A, C, dan D sedang dipakai, sedangkan Ruang B dan E kosong',
    kunci_huruf: 'A',
    pembahasan: 'Urutan A-B-C-D-E dipetakan ke 1-0-1-1-0, sehingga A=1, B=0, C=1, D=1, E=0.'
  },
  {
    id: 'SAS_PG_09',
    nomor: 9,
    kategori: 'Perkembangan TIK & Perkakas Digital',
    teks: 'Kehadiran perangkat telepon pintar (smartphone) saat ini telah mampu menggantikan fungsi berbagai peralatan konvensional berikut secara langsung, KECUALI ....',
    gambar: null,
    opsi: [
      'Mesin tik dan surat pos untuk mengirim pesan tertulis',
      'Pemutar musik MP3 dan kamera untuk merekam video',
      'Mesin pencetak tiga dimensi (3D printer) dan scanner besar',
      'Koran cetak untuk membaca berita dan peta penunjuk jalan'
    ],
    kunci: 'Mesin pencetak tiga dimensi (3D printer) dan scanner besar',
    kunci_huruf: 'C',
    pembahasan: 'Smartphone belum memiliki mekanisme fisik pencetak objek 3D maupun flatbed scanner fisik berukuran besar.'
  },
  {
    id: 'SAS_PG_10',
    nomor: 10,
    kategori: 'Perkembangan TIK & Perkakas Digital',
    teks: 'Layanan pembayaran elektronik melalui aplikasi ponsel pintar tanpa harus menggunakan rekening bank secara langsung (seperti GoPay, OVO, dan DANA) disebut ....',
    gambar: null,
    opsi: ['Electronic-wallet', 'Tele-medicine', 'Live-streaming', 'Cloud-storage'],
    kunci: 'Electronic-wallet',
    kunci_huruf: 'A',
    pembahasan: 'GoPay, OVO, dan DANA adalah dompet elektronik (Electronic-wallet / e-wallet).'
  },
  {
    id: 'SAS_PG_11',
    nomor: 11,
    kategori: 'Data dan Aplikasi',
    teks: 'Urutan satuan kapasitas penyimpanan data digital dari ukuran yang paling KECIL ke ukuran yang paling BESAR adalah ....',
    gambar: null,
    opsi: [
      'Kilobyte (KB) - Megabyte (MB) - Terabyte (TB) - Gigabyte (GB)',
      'Megabyte (MB) - Kilobyte (KB) - Gigabyte (GB) - Terabyte (TB)',
      'Byte (B) - Kilobyte (KB) - Gigabyte (GB) - Megabyte (MB)',
      'Byte (B) - Kilobyte (KB) - Megabyte (MB) - Gigabyte (GB)'
    ],
    kunci: 'Byte (B) - Kilobyte (KB) - Megabyte (MB) - Gigabyte (GB)',
    kunci_huruf: 'D',
    pembahasan: 'Hierarki ukuran dari kecil ke besar: Byte (B) < Kilobyte (KB) < Megabyte (MB) < Gigabyte (GB) < Terabyte (TB).'
  },
  {
    id: 'SAS_PG_12',
    nomor: 12,
    kategori: 'Data dan Aplikasi',
    teks: 'Komang menyimpan file tugas rata-rata sebesar 500 Kilobyte (KB) per hari ke dalam flashdisk. Jika 1 MB = 1.000 KB, berapa ruang penyimpanan yang terpakai selama 30 hari?',
    gambar: null,
    opsi: ['15 Megabyte (MB)', '150 Megabyte (MB)', '1,5 Gigabyte (GB)', '15 Gigabyte (GB)'],
    kunci: '15 Megabyte (MB)',
    kunci_huruf: 'A',
    pembahasan: '500 KB × 30 hari = 15.000 KB = 15 MB.'
  },
  {
    id: 'SAS_PG_13',
    nomor: 13,
    kategori: 'Data dan Aplikasi',
    teks: 'Saat siswa mengetik laporan di aplikasi pengolah kata, hubungan yang tepat antara data masukan (input) dan keluaran (output) adalah ....',
    gambar: null,
    opsi: [
      'Ketikan huruf dari keyboard adalah output, sedangkan aplikasi adalah perangkat kerasnya',
      'Dokumen laporan yang tercetak di kertas adalah data input, sedangkan ketikan adalah output',
      'Aplikasi bekerja sendiri membuat teks laporan tanpa memerlukan data masukan dari pengguna',
      'Ketikan teks dari pengguna menjadi data input yang diproses aplikasi menjadi dokumen output'
    ],
    kunci: 'Ketikan teks dari pengguna menjadi data input yang diproses aplikasi menjadi dokumen output',
    kunci_huruf: 'D',
    pembahasan: 'Pada siklus Input-Proses-Output (IPO), ketikan keyboard merupakan data input yang diolah oleh aplikasi hingga menghasilkan dokumen output.'
  },
  {
    id: 'SAS_PG_14',
    nomor: 14,
    kategori: 'Sistem Komputer (Perangkat Keras)',
    teks: 'Perhatikan diagram arsitektur dasar Sistem Komputer berikut! Komponen perangkat keras yang tepat untuk mengisi bagian [ X ] dan bagian [ Y ] secara berturut-turut adalah ....',
    gambar: imgSoal14,
    opsi: [
      '[X] Peranti Pemroses (CPU) dan [Y] Penyimpan Sekunder (SSD/Harddisk)',
      '[X] Penyimpan Sekunder (Flashdisk) dan [Y] Peranti Masukan (Scanner)',
      '[X] Peranti Keluaran (Monitor) dan [Y] Papan Sirkuit (Motherboard)',
      '[X] Penyuplai Daya (Power Supply) dan [Y] Kartu Jaringan (Wi-Fi)'
    ],
    kunci: '[X] Peranti Pemroses (CPU) dan [Y] Penyimpan Sekunder (SSD/Harddisk)',
    kunci_huruf: 'A',
    pembahasan: 'Blok [X] di tengah menghubungkan Input ke Output (CPU & Memori Utama), dan [Y] adalah Secondary Storage (SSD/Harddisk).'
  },
  {
    id: 'SAS_PG_15',
    nomor: 15,
    kategori: 'Sistem Komputer (Perangkat Keras)',
    teks: "Perhatikan gambar 4 komponen perangkat keras (hardware) komputer berikut! Komponen yang berfungsi sebagai 'otak' komputer untuk memproses instruksi serta komponen yang berfungsi sebagai memori penyimpan sementara saat program berjalan ditunjukkan oleh nomor ....",
    gambar: imgSoal15,
    opsi: [
      'Nomor [ 1 ] (Processor/CPU) dan Nomor [ 3 ] (Penyimpan SSD)',
      'Nomor [ 1 ] (Processor/CPU) dan Nomor [ 2 ] (Memori RAM)',
      'Nomor [ 2 ] (Memori RAM) dan Nomor [ 4 ] (Layar Monitor)',
      'Nomor [ 3 ] (Penyimpan SSD) dan Nomor [ 4 ] (Layar Monitor)'
    ],
    kunci: 'Nomor [ 1 ] (Processor/CPU) dan Nomor [ 2 ] (Memori RAM)',
    kunci_huruf: 'B',
    pembahasan: 'Gambar [1] adalah Core CPU (otak komputer) dan Gambar [2] adalah modul Memori RAM (memori kerja sementara).'
  },
  {
    id: 'SAS_PG_16',
    nomor: 16,
    kategori: 'Sistem Komputer (Perangkat Keras)',
    teks: 'Perhatikan tabel spesifikasi dan harga komputer dari 4 toko berikut! Pak Dipa memiliki anggaran maksimal Rp5.350.000,00 untuk membeli komputer penyunting video (video editing) yang membutuhkan kapasitas RAM besar. Toko manakah yang paling tepat dipilih?',
    gambar: null,
    tabel: {
      headers: ['Nama Toko', 'Prosesor (CPU)', 'Kapasitas RAM', 'Penyimpanan', 'Harga Penawaran'],
      rows: [
        ['Toko A', 'Intel Core i3 2.0 GHz', '4 GB', 'HDD 500 GB', 'Rp5.299.000,00'],
        ['Toko B', 'Intel Core i3 2.0 GHz', '4 GB', 'HDD 500 GB', 'Rp5.395.000,00'],
        ['Toko C', 'Intel Core i3 2.0 GHz', '2 GB', 'HDD 500 GB', 'Rp5.099.000,00'],
        ['Toko D', 'Intel Core i3 2.0 GHz', '2 GB', 'HDD 500 GB', 'Rp5.199.000,00']
      ]
    },
    opsi: [
      'Toko B, karena memiliki spesifikasi tinggi dengan harga paling mahal',
      'Toko C, karena harganya paling murah sehingga menghemat biaya',
      'Toko D, karena harganya berada di tengah meskipun RAM hanya 2 GB',
      'Toko A, karena memiliki RAM terbesar (4 GB) dan harganya sesuai anggaran'
    ],
    kunci: 'Toko A, karena memiliki RAM terbesar (4 GB) dan harganya sesuai anggaran',
    kunci_huruf: 'D',
    pembahasan: 'Anggaran maks Rp5.350.000 -> Toko B (Rp5.395.000) melebihi anggaran, sementara Toko C & D RAM-nya hanya 2 GB. Toko A memiliki RAM 4 GB dan harga Rp5.299.000 masuk anggaran.'
  },
  {
    id: 'SAS_PG_17',
    nomor: 17,
    kategori: 'Sistem Komputer (Perangkat Lunak)',
    teks: 'Perhatikan diagram hubungan antara perangkat keras, perangkat lunak, dan pengguna berikut! Perangkat lunak utama yang menempati posisi [ X ] sebagai penghubung antara perangkat keras (hardware) dengan program aplikasi adalah ....',
    gambar: imgSoal17,
    opsi: ['Program Utility', 'Sistem Operasi', 'Bahasa Pemrograman', 'Basis Data (Database)'],
    kunci: 'Sistem Operasi',
    kunci_huruf: 'B',
    pembahasan: 'Sistem Operasi (Operating System) berperan sebagai pengelola utama sistem dan jembatan antara hardware dengan aplikasi.'
  },
  {
    id: 'SAS_PG_18',
    nomor: 18,
    kategori: 'Sistem Komputer (Perangkat Lunak)',
    teks: 'Perhatikan daftar ikon perangkat lunak pada gambar berikut! Berdasarkan gambar di atas, kelompok perangkat lunak yang ketiganya termasuk Sistem Operasi (Operating System) ditunjukkan oleh nomor ....',
    gambar: imgSoal18,
    opsi: [
      'Nomor [1], Nomor [2], dan Nomor [3]',
      'Nomor [2], Nomor [3], dan Nomor [4]',
      'Nomor [1], Nomor [3], dan Nomor [5]',
      'Nomor [2], Nomor [4], dan Nomor [5]'
    ],
    kunci: 'Nomor [1], Nomor [3], dan Nomor [5]',
    kunci_huruf: 'C',
    pembahasan: '[1] Windows, [3] Android, dan [5] Ubuntu Linux adalah Sistem Operasi; sedangkan [2] MS Word dan [4] Photoshop adalah program aplikasi.'
  },
  {
    id: 'SAS_PG_19',
    nomor: 19,
    kategori: 'Sistem Komputer (Perangkat Lunak)',
    teks: 'Pasangan yang tepat antara jenis program aplikasi dan contoh perangkat lunaknya adalah ....',
    gambar: null,
    opsi: [
      'Pengolah Grafis : Adobe Photoshop, GIMP, Inkscape, dan CorelDraw',
      'Pengolah Lembar Kerja : Microsoft Word, Notepad, dan LibreOffice Writer',
      'Pemutar Multimedia : Microsoft Access, MySQL, dan PostgreSQL',
      'Program Bantu (Utility) : AutoCAD, Google Sheets, dan VLC Player'
    ],
    kunci: 'Pengolah Grafis : Adobe Photoshop, GIMP, Inkscape, dan CorelDraw',
    kunci_huruf: 'A',
    pembahasan: 'Adobe Photoshop, GIMP, Inkscape, dan CorelDraw adalah aplikasi pengolah grafis/desain gambar.'
  },
  {
    id: 'SAS_PG_20',
    nomor: 20,
    kategori: 'Kode Biner & Standar Karakter ASCII',
    teks: 'Mengapa sistem komputer menggunakan sistem bilangan biner (basis 2 yang hanya terdiri atas angka 0 dan 1) untuk memproses dan menyimpan seluruh data di dalam komponen elektroniknya?',
    gambar: null,
    opsi: [
      'Karena penggunaan angka 0 dan 1 membuat ukuran layar monitor dan papan ketik komputer menjadi lebih berat dan lebar',
      'Karena komputer hanya dirancang untuk menghitung angka nol dan satu serta tidak sanggup menampilkan huruf maupun gambar',
      'Karena bilangan biner memiliki sepuluh simbol angka dari 0 sampai 9 sehingga sama persis dengan perhitungan jari manusia',
      'Karena komponen elektronik komputer bekerja berdasarkan dua kondisi sinyal fisik, seperti arus listrik menyala (ON/1) dan padam (OFF/0)'
    ],
    kunci: 'Karena komponen elektronik komputer bekerja berdasarkan dua kondisi sinyal fisik, seperti arus listrik menyala (ON/1) dan padam (OFF/0)',
    kunci_huruf: 'D',
    pembahasan: 'Transistor dan gerbang logika pada komputer merepresentasikan data lewat dua kondisi fisik tegangan listrik (ON=1, OFF=0).'
  },
  {
    id: 'SAS_PG_21',
    nomor: 21,
    kategori: 'Kode Biner & Standar Karakter ASCII',
    teks: "Perhatikan ilustrasi proses penekanan tombol karakter pada papan ketik (keyboard) berikut! Ketika kita menekan satu tombol huruf di keyboard (misalnya huruf 'A'), data apakah yang sebenarnya dikirimkan dan diproses di dalam CPU komputer?",
    gambar: imgSoal21,
    opsi: [
      'Kode angka standar (ASCII) yang diterjemahkan menjadi deretan sinyal biner (0 dan 1)',
      "Rekaman gelombang suara pengucapan huruf 'A' yang dikirim melalui kabel mikrofon",
      "Tinta cetak berbentuk huruf 'A' yang langsung ditempelkan dari keyboard ke kaca monitor",
      'Potongan gambar foto tombol keyboard yang disimpan ke dalam kipas pendingin prosesor'
    ],
    kunci: 'Kode angka standar (ASCII) yang diterjemahkan menjadi deretan sinyal biner (0 dan 1)',
    kunci_huruf: 'A',
    pembahasan: "Karakter 'A' dipetakan ke kode ASCII 65 dan dikirim ke CPU dalam deretan bit biner 01000001."
  },
  {
    id: 'SAS_PG_22',
    nomor: 22,
    kategori: 'Kode Biner & Standar Karakter ASCII',
    teks: "Dalam standar pengkodean karakter ASCII, huruf kapital 'A' diwakili oleh nilai desimal 65, huruf 'B' = 66, huruf 'C' = 67, dan seterusnya secara berurutan. Jika seorang siswa menekan tombol huruf kapital 'C' (67) pada keyboard, kode biner 8-bit yang dikirim ke komputer adalah ....",
    gambar: null,
    opsi: ['01000001', '01000010', '01000011', '01000100'],
    kunci: '01000011',
    kunci_huruf: 'C',
    pembahasan: '67 = 64 + 2 + 1 -> bit ke-6 (64), bit ke-1 (2), dan bit ke-0 (1) bernilai 1 -> 01000011.'
  },
  {
    id: 'SAS_PG_23',
    nomor: 23,
    kategori: 'Kode Biner & Standar Karakter ASCII',
    teks: 'Hasil konversi bilangan desimal 19 ke dalam bilangan biner 5-bit, serta hasil konversi bilangan biner 10110 ke dalam bilangan desimal secara berturut-turut adalah ....',
    gambar: null,
    opsi: ['10001 dan 20', '10011 dan 22', '10101 dan 22', '11001 dan 26'],
    kunci: '10011 dan 22',
    kunci_huruf: 'B',
    pembahasan: '19 = 16 + 2 + 1 = 10011. Sedangkan 10110 = 16 + 0 + 4 + 2 + 0 = 22.'
  },
  {
    id: 'SAS_PG_24',
    nomor: 24,
    kategori: 'Interaksi dengan Perkakas (GUI vs CLI)',
    teks: 'Antarmuka pengguna pada komputer dan ponsel pintar yang menggunakan ikon gambar, menu visual, dan tombol yang mudah diklik tanpa harus mengetik baris perintah teks disebut ....',
    gambar: null,
    opsi: [
      'Command Line Interface (CLI)',
      'Voice User Interface (VUI)',
      'Graphical User Interface (GUI)',
      'Text Based Interface (TBI)'
    ],
    kunci: 'Graphical User Interface (GUI)',
    kunci_huruf: 'C',
    pembahasan: 'GUI (Graphical User Interface) memudahkan interaksi pengguna dengan simbol visual, jendela, ikon, dan menu.'
  },
  {
    id: 'SAS_PG_25',
    nomor: 25,
    kategori: 'Interaksi dengan Perkakas (GUI vs CLI)',
    teks: 'Pada pojok kanan atas jendela aplikasi berbasis GUI (seperti Kalkulator dan File Explorer), fungsi dari tombol kontrol bertanda garis datar ( - ) atau Minimize saat diklik adalah ....',
    gambar: null,
    opsi: [
      'Menutup program aplikasi secara permanen dari layar komputer',
      'Menyembunyikan jendela aplikasi sementara ke bilah tugas (taskbar)',
      'Memperbesar tampilan jendela aplikasi hingga memenuhi seluruh layar',
      'Menghapus seluruh riwayat perhitungan di dalam memori komputer'
    ],
    kunci: 'Menyembunyikan jendela aplikasi sementara ke bilah tugas (taskbar)',
    kunci_huruf: 'B',
    pembahasan: 'Tombol Minimize menyembunyikan sementara jendela ke taskbar tanpa menutup aplikasi.'
  },
  {
    id: 'SAS_PG_26',
    nomor: 26,
    kategori: 'Pengelolaan File dan Folder',
    teks: 'Ekstensi file menandakan jenis berkas dan aplikasi pembukanya. Manakah pasangan nama file dan jenis berkas berikut yang TIDAK tepat?',
    gambar: null,
    opsi: [
      'Tugas_Surat.docx adalah berkas dokumen teks Microsoft Word',
      'Foto_Sekolah.jpg adalah berkas gambar atau citra digital',
      'Materi_Kelas7.pptx adalah berkas slide Microsoft PowerPoint',
      'Daftar_Nilai.exe adalah berkas tabel angka Microsoft Excel'
    ],
    kunci: 'Daftar_Nilai.exe adalah berkas tabel angka Microsoft Excel',
    kunci_huruf: 'D',
    pembahasan: 'Berkas Excel menggunakan ekstensi .xlsx / .xls, sedangkan .exe adalah program aplikasi Windows yang dapat dieksekusi.'
  },
  {
    id: 'SAS_PG_27',
    nomor: 27,
    kategori: 'Pengelolaan File dan Folder',
    teks: 'Perhatikan bagan struktur hierarki folder berikut! Jika folder utama Data_Sekolah tersimpan di drive D:\\, penulisan jalur lokasi (path) yang tepat untuk membuka file Tugas_Word.docx adalah ....',
    gambar: imgSoal27,
    opsi: [
      'D:\\Data_Sekolah\\Ekskul\\Pramuka\\Tugas_Word.docx',
      'D:\\Data_Sekolah\\Kelas_7\\Matematika\\Tugas_Word.docx',
      'D:\\Data_Sekolah\\Kelas_7\\Informatika\\Tugas_Word.docx',
      'D:\\Kelas_7\\Data_Sekolah\\Informatika\\Tugas_Word.docx'
    ],
    kunci: 'D:\\Data_Sekolah\\Kelas_7\\Informatika\\Tugas_Word.docx',
    kunci_huruf: 'C',
    pembahasan: 'Pada hierarki Explorer terlihat Data_Sekolah -> Kelas_7 -> Informatika -> Tugas_Word.docx.'
  },
  {
    id: 'SAS_PG_28',
    nomor: 28,
    kategori: 'Pengelolaan File dan Folder',
    teks: 'Untuk memindahkan sebuah file dari folder Downloads ke folder Tugas agar file aslinya berpindah tempat sepenuhnya (tidak sekadar digandakan), pintasan keyboard yang digunakan adalah ....',
    gambar: null,
    opsi: [
      'Ctrl + C lalu Ctrl + V',
      'Ctrl + Z lalu Ctrl + P',
      'Ctrl + C lalu Ctrl + X',
      'Ctrl + X lalu Ctrl + V'
    ],
    kunci: 'Ctrl + X lalu Ctrl + V',
    kunci_huruf: 'D',
    pembahasan: 'Ctrl + X melakukan Cut (potong/pindah) dan Ctrl + V melakukan Paste di folder tujuan.'
  },
  {
    id: 'SAS_PG_29',
    nomor: 29,
    kategori: 'Aplikasi Perkantoran (MS Word)',
    teks: 'Perhatikan gambar menu Ribbon pada aplikasi Microsoft Word berikut! Untuk membuat teks judul menjadi cetak TEBAL sekaligus BERGARIS BAWAH, pasangan tombol pada Group Font yang harus diklik adalah ....',
    gambar: imgSoal29,
    opsi: [
      'Nomor [1] dan Nomor [2]',
      'Nomor [1] dan Nomor [3]',
      'Nomor [2] dan Nomor [3]',
      'Nomor [2] dan Nomor [4]'
    ],
    kunci: 'Nomor [1] dan Nomor [3]',
    kunci_huruf: 'B',
    pembahasan: '[1] adalah ikon B (Bold/tebal) dan [3] adalah ikon U (Underline/garis bawah).'
  },
  {
    id: 'SAS_PG_30',
    nomor: 30,
    kategori: 'Aplikasi Perkantoran (MS Word)',
    teks: 'Berdasarkan gambar menu Ribbon pada soal nomor 29 di atas, ikon untuk merapikan paragraf agar rata di tepi kiri dan kanan sekaligus (Justify) ditunjukkan oleh nomor ....',
    gambar: imgSoal29,
    opsi: ['Nomor [5]', 'Nomor [6]', 'Nomor [7]', 'Nomor [8]'],
    kunci: 'Nomor [8]',
    kunci_huruf: 'D',
    pembahasan: '[5] Align Left, [6] Center, [7] Align Right, dan [8] Justify (rata kiri-kanan).'
  },
  {
    id: 'SAS_PG_31',
    nomor: 31,
    kategori: 'Aplikasi Perkantoran (MS Word)',
    teks: 'Pengaturan orientasi halaman (Orientation) pada Microsoft Word agar posisi kertas memanjang secara vertikal ke bawah disebut ....',
    gambar: null,
    opsi: ['Landscape', 'Justify', 'Portrait', 'Margins'],
    kunci: 'Portrait',
    kunci_huruf: 'C',
    pembahasan: 'Portrait adalah orientasi kertas tegak/vertikal, sedangkan Landscape mendatar/horizontal.'
  },
  {
    id: 'SAS_PG_32',
    nomor: 32,
    kategori: 'Aplikasi Perkantoran (MS Word)',
    teks: 'Pada aplikasi Microsoft Word, fitur untuk menyisipkan Tabel (Table), Gambar (Pictures), dan Bentuk bangun datar (Shapes) ke dalam dokumen terletak pada tab menu ....',
    gambar: null,
    opsi: ['Tab Home', 'Tab Insert', 'Tab Layout', 'Tab Review'],
    kunci: 'Tab Insert',
    kunci_huruf: 'B',
    pembahasan: 'Tab Insert berisi perintah untuk menyisipkan objek seperti Table, Pictures, Shapes, Header, dan Footer.'
  },
  {
    id: 'SAS_PG_33',
    nomor: 33,
    kategori: 'Aplikasi Perkantoran (MS Word)',
    teks: 'Saat mengetik di Microsoft Word, sebuah kalimat tidak sengaja terhapus. Pintasan keyboard (shortcut) untuk membatalkan perintah terakhir dan mengembalikan teks tersebut adalah ....',
    gambar: null,
    opsi: ['Ctrl + S (Save)', 'Ctrl + P (Print)', 'Ctrl + Z (Undo)', 'Ctrl + B (Bold)'],
    kunci: 'Ctrl + Z (Undo)',
    kunci_huruf: 'C',
    pembahasan: 'Ctrl + Z adalah shortcut Undo untuk membatalkan aksi terakhir.'
  },
  {
    id: 'SAS_PG_34',
    nomor: 34,
    kategori: 'Aplikasi Perkantoran (MS Word)',
    teks: 'Komponen bagian surat di bawah ini yang WAJIB dicantumkan ketika mengetik Surat Resmi sekolah/instansi, tetapi tidak ada pada Surat Pribadi adalah ....',
    gambar: null,
    opsi: [
      'Kop surat instansi, nomor surat, lampiran, dan perihal',
      'Nama kota, tanggal penulisan surat, dan salam pembuka',
      'Paragraf menanyakan kabar dan cerita pengalaman liburan',
      'Salam penutup persahabatan dan nama panggilan pengirim'
    ],
    kunci: 'Kop surat instansi, nomor surat, lampiran, dan perihal',
    kunci_huruf: 'A',
    pembahasan: 'Surat resmi memiliki kop surat instansi, nomor surat, lampiran, dan hal/perihal sebagai ciri formal kelembagaan.'
  },
  {
    id: 'SAS_PG_35',
    nomor: 35,
    kategori: 'Aplikasi Perkantoran (Google Docs)',
    teks: 'Ketika mengerjakan dokumen bersama teman secara daring di Google Docs, pengaturan akses pada menu Bagikan (Share) agar teman kelompok dapat ikut mengetik dan mengubah isi teks adalah ....',
    gambar: null,
    opsi: [
      'Pelihat (Viewer)',
      'Pengomentar (Commenter)',
      'Editor (Penyunting)',
      'Dibatasi (Restricted)'
    ],
    kunci: 'Editor (Penyunting)',
    kunci_huruf: 'C',
    pembahasan: 'Hak akses Editor memberi izin untuk mengedit dan mengetik langsung ke dalam dokumen.'
  },
  {
    id: 'SAS_PG_36',
    nomor: 36,
    kategori: 'Surat Elektronik (Surel / Email)',
    teks: 'Perhatikan gambar jendela penulisan surat elektronik (Compose Email) berikut! Untuk melampirkan file dokumen tugas (.pdf atau .docx) ke dalam email, tombol yang harus diklik ditunjukkan oleh huruf ....',
    gambar: imgSoal36,
    opsi: ['Bagian [ P ]', 'Bagian [ Q ]', 'Bagian [ R ]', 'Bagian [ S ]'],
    kunci: 'Bagian [ S ]',
    kunci_huruf: 'D',
    pembahasan: 'Bagian [S] menunjuk ikon klip kertas (Attach files / Lampirkan file).'
  },
  {
    id: 'SAS_PG_37',
    nomor: 37,
    kategori: 'Surat Elektronik (Surel / Email)',
    teks: 'Perbedaan fungsi antara kolom tembusan Cc (Carbon Copy) dan kolom Bcc (Blind Carbon Copy) saat mengirim email ke beberapa orang adalah ....',
    gambar: null,
    opsi: [
      'Alamat email di kolom Cc terlihat oleh penerima lain, sedangkan alamat di kolom Bcc disembunyikan dari penerima lain',
      'Penerima di kolom Cc hanya mendapat judul pesan, sedangkan penerima di kolom Bcc mendapat seluruh isi lampiran',
      'Kolom Cc khusus untuk mengirim file berukuran besar, sedangkan kolom Bcc khusus untuk mengirim pesan teks singkat',
      'Kolom Cc menyembunyikan nama pengirim email, sedangkan kolom Bcc menampilkan kata sandi akun pengirim email'
    ],
    kunci: 'Alamat email di kolom Cc terlihat oleh penerima lain, sedangkan alamat di kolom Bcc disembunyikan dari penerima lain',
    kunci_huruf: 'A',
    pembahasan: 'Bcc (Blind Carbon Copy) menyembunyikan daftar alamat penerima tembusan dari penerima lainnya.'
  },
  {
    id: 'SAS_PG_38',
    nomor: 38,
    kategori: 'Surat Elektronik (Surel / Email)',
    teks: 'Manakah tindakan di bawah ini yang sesuai dengan etika mengirim surat elektronik (email) tugas sekolah kepada guru?',
    gambar: null,
    opsi: [
      'Mengosongkan kolom Subjek dan langsung mengirim lampiran file tanpa salam',
      'Mengetik seluruh isi pesan dengan huruf kapital semua beserta tanda seru',
      'Mengisi Subjek dengan jelas serta menuliskan salam dan identitas diri siswa',
      'Mengirimkan email yang sama berkali-kali agar kotak masuk guru penuh'
    ],
    kunci: 'Mengisi Subjek dengan jelas serta menuliskan salam dan identitas diri siswa',
    kunci_huruf: 'C',
    pembahasan: 'Netiket mengirim email resmi menuntut Subjek yang jelas, salam pembuka sopan, serta identitas diri lengkap.'
  },
  {
    id: 'SAS_PG_39',
    nomor: 39,
    kategori: 'Interaksi Antar Perangkat',
    teks: 'Untuk mengirim satu file foto antar-smartphone secara nirkabel (tanpa kabel) dalam jarak dekat ketika tidak ada kuota internet maupun sinyal Wi-Fi, fitur yang paling tepat digunakan adalah ....',
    gambar: null,
    opsi: ['Bluetooth', 'Kabel HDMI', 'Layanan SMS', 'Kabel LAN'],
    kunci: 'Bluetooth',
    kunci_huruf: 'A',
    pembahasan: 'Bluetooth adalah teknologi komunikasi nirkabel jarak pendek yang tidak membutuhkan kuota internet.'
  },
  {
    id: 'SAS_PG_40',
    nomor: 40,
    kategori: 'Interaksi Antar Perangkat',
    teks: 'Fitur pada smartphone untuk membagikan koneksi internet seluler menjadi pancaran sinyal Wi-Fi agar dapat dihubungkan ke laptop disebut ....',
    gambar: null,
    opsi: [
      'Crawling (Perayapan)',
      'Tethering (Hotspot)',
      'Formatting (Format)',
      'Booting (Penyalaan)'
    ],
    kunci: 'Tethering (Hotspot)',
    kunci_huruf: 'B',
    pembahasan: 'Tethering / Portable Hotspot membagikan koneksi data seluler dari smartphone ke perangkat lain via Wi-Fi.'
  },
  {
    id: 'SAS_PG_41',
    nomor: 41,
    kategori: 'Interaksi Antar Perangkat',
    teks: 'Bagaimana bentuk interaksi antarperangkat yang terjadi pada sistem kamera pengawas atau CCTV (Closed-Circuit Television) di lingkungan sekolah?',
    gambar: null,
    opsi: [
      'Kamera memancarkan sinyal internet gratis ke ponsel seluruh siswa',
      'Kamera menghapus virus berbahaya yang menyerang komputer sekolah',
      'Kamera mencetak suara percakapan ruangan menjadi kertas laporan',
      'Kamera merekam video lalu mengirimkannya ke layar monitor dan penyimpan'
    ],
    kunci: 'Kamera merekam video lalu mengirimkannya ke layar monitor dan penyimpan',
    kunci_huruf: 'D',
    pembahasan: 'Kamera CCTV bertindak sebagai input pengambil rekaman yang diteruskan ke layar pemantau dan media rekam (NVR/DVR).'
  },
  {
    id: 'SAS_PG_42',
    nomor: 42,
    kategori: 'Pengantar Jaringan Komputer & Internet',
    teks: 'Jaringan komputer yang menghubungkan perangkat dalam satu area terbatas seperti di dalam ruang Laboratorium Komputer sekolah disebut ....',
    gambar: null,
    opsi: [
      'LAN (Local Area Network)',
      'WAN (Wide Area Network)',
      'MAN (Metropolitan Area Network)',
      'GAN (Global Area Network)'
    ],
    kunci: 'LAN (Local Area Network)',
    kunci_huruf: 'A',
    pembahasan: 'LAN mencakup area geografis kecil/terbatas seperti satu ruangan, lab, atau satu gedung.'
  },
  {
    id: 'SAS_PG_43',
    nomor: 43,
    kategori: 'Pengantar Jaringan Komputer & Internet',
    teks: 'Perangkat keras jaringan yang berfungsi menghubungkan jaringan lokal ke internet (ISP) serta memancarkan sinyal Wi-Fi adalah ....',
    gambar: null,
    opsi: [
      'Flashdisk dan Harddisk',
      'Proyektor dan Scanner',
      'Modem dan Wireless Router',
      'Power Supply dan Heatsink'
    ],
    kunci: 'Modem dan Wireless Router',
    kunci_huruf: 'C',
    pembahasan: 'Modem menghubungkan ke ISP, sedangkan Wireless Router membagikan koneksi serta memancarkan sinyal Wi-Fi.'
  },
  {
    id: 'SAS_PG_44',
    nomor: 44,
    kategori: 'Pengantar Jaringan Komputer & Internet',
    teks: 'Cara paling tepat untuk mengamankan jaringan Wi-Fi (Wireless LAN) di rumah atau sekolah agar tidak dipakai sembarangan oleh orang asing adalah ....',
    gambar: null,
    opsi: [
      'Mematikan layar monitor komputer setiap kali selesai mengetik',
      'Menyimpan perangkat router di dalam lemari besi yang terkunci',
      'Mengganti nama Wi-Fi dengan alamat rumah dan nomor telepon',
      'Mengaktifkan pengaman jaringan (WPA2) dan memasang kata sandi'
    ],
    kunci: 'Mengaktifkan pengaman jaringan (WPA2) dan memasang kata sandi',
    kunci_huruf: 'D',
    pembahasan: 'Protokol enkripsi WPA2/WPA3 dan kata sandi kuat melindungi akses jaringan nirkabel dari penyusup.'
  },
  {
    id: 'SAS_PG_45',
    nomor: 45,
    kategori: 'Data, Informasi, Konten & Pengelolaannya',
    teks: "Deretan angka mentah 75, 80, 90, 65, 85 disebut sebagai 'Data'. Kapan deretan angka tersebut berubah menjadi 'Informasi'?",
    gambar: null,
    opsi: [
      'Ketika angka tersebut dihapus seluruhnya dari buku catatan guru',
      'Ketika telah diolah dan diberi makna, misalnya rata-rata nilai kelas VII B adalah 79',
      'Ketika disalin secara acak ke kertas buram tanpa keterangan nama pelajaran',
      'Ketika angkanya dikurangi satu per satu tanpa proses perhitungan apa pun'
    ],
    kunci: 'Ketika telah diolah dan diberi makna, misalnya rata-rata nilai kelas VII B adalah 79',
    kunci_huruf: 'B',
    pembahasan: 'Informasi adalah data yang telah diolah, dirangkum, atau diberi konteks sehingga bermakna dan berguna.'
  },
  {
    id: 'SAS_PG_46',
    nomor: 46,
    kategori: 'Data, Informasi, Konten & Pengelolaannya',
    teks: 'Fitur pada peramban web (browser) yang digunakan untuk menandai dan menyimpan alamat situs web penting agar mudah dibuka kembali di kemudian hari adalah ....',
    gambar: null,
    opsi: [
      'Fitur Bookmark (Markah)',
      'Fitur Format (Hapus Isi)',
      'Fitur Task Manager (Tugas)',
      'Fitur Recycle Bin (Sampah)'
    ],
    kunci: 'Fitur Bookmark (Markah)',
    kunci_huruf: 'A',
    pembahasan: 'Bookmark (Markah) menyimpan pintasan URL situs web favorit agar cepat diakses ulang.'
  },
  {
    id: 'SAS_PG_47',
    nomor: 47,
    kategori: 'Data, Informasi, Konten & Pengelolaannya',
    teks: 'Perhatikan tiga kalimat berikut:\n(1) Pameran Buku diadakan di Gedung Kesenian Singaraja tanggal 10-14 November 2026.\n(2) Buku cerita di pameran ini memiliki alur paling bagus dan sangat mengharukan.\n(3) Meneteskan air jeruk nipis ke hidung terbukti medis menyembuhkan semua virus.\nUrutan kategori yang tepat untuk kalimat (1), (2), dan (3) di atas adalah ....',
    gambar: null,
    opsi: [
      '(1) Opini, (2) Fakta, dan (3) Hoaks',
      '(1) Fakta, (2) Opini, dan (3) Hoaks',
      '(1) Fakta, (2) Hoaks, dan (3) Opini',
      '(1) Hoaks, (2) Opini, dan (3) Fakta'
    ],
    kunci: '(1) Fakta, (2) Opini, dan (3) Hoaks',
    kunci_huruf: 'B',
    pembahasan: '(1) memuat tempat/tanggal konkret (Fakta), (2) penilaian subjektif "paling bagus" (Opini), (3) klaim medis palsu berbahaya (Hoaks).'
  },
  {
    id: 'SAS_PG_48',
    nomor: 48,
    kategori: 'Cara Kerja Mesin Pencari & Relevansi',
    teks: 'Untuk mencari informasi di internet, langkah awal yang harus dilakukan pengguna setelah membuka aplikasi peramban (browser) pada komputer atau ponsel pintar adalah ....',
    gambar: null,
    opsi: [
      'Mengetikkan alamat situs mesin pencari (seperti google.com) lalu memasukkan kata kunci pencarian',
      'Membuka menu pengaturan sistem operasi lalu menghapus seluruh riwayat penyimpanan komputer',
      'Mematikan sambungan jaringan Wi-Fi terlebih dahulu agar halaman peramban terbuka lebih cepat',
      'Menekan tombol cetak halaman pada papan ketik sebelum menuliskan kalimat yang ingin dicari'
    ],
    kunci: 'Mengetikkan alamat situs mesin pencari (seperti google.com) lalu memasukkan kata kunci pencarian',
    kunci_huruf: 'A',
    pembahasan: 'Pencarian web diawali dengan mengakses mesin pencari (Google, Bing, dll.) dan mengetikkan kata kunci yang relevan.'
  },
  {
    id: 'SAS_PG_49',
    nomor: 49,
    kategori: 'Cara Kerja Mesin Pencari & Relevansi',
    teks: 'Urutan tiga tahapan cara kerja mesin pencari (search engine) di internet yang benar adalah ....',
    gambar: null,
    opsi: [
      'Indexing (Pengindeksan) -> Crawling (Perayapan) -> Ranking (Pemeringkatan)',
      'Ranking (Pemeringkatan) -> Indexing (Pengindeksan) -> Crawling (Perayapan)',
      'Crawling (Perayapan) -> Indexing (Pengindeksan) -> Ranking (Pemeringkatan)',
      'Crawling (Perayapan) -> Ranking (Pemeringkatan) -> Indexing (Pengindeksan)'
    ],
    kunci: 'Crawling (Perayapan) -> Indexing (Pengindeksan) -> Ranking (Pemeringkatan)',
    kunci_huruf: 'C',
    pembahasan: 'Mesin pencari bekerja bertahap: merayapi halaman (Crawling) -> mengindeks kata kunci (Indexing) -> mengurutkan relevansi hasil (Ranking).'
  },
  {
    id: 'SAS_PG_50',
    nomor: 50,
    kategori: 'Cara Kerja Mesin Pencari & Relevansi',
    teks: 'Penulisan kata kunci (keyword) di mesin pencari Google agar hasil pencarian yang muncul khusus berupa file dokumen berformat PDF (.pdf) tentang Literasi Digital adalah ....',
    gambar: null,
    opsi: [
      'site:go.id Literasi Digital',
      'link:html Literasi Digital',
      'images:jpg Literasi Digital',
      'filetype:pdf Literasi Digital'
    ],
    kunci: 'filetype:pdf Literasi Digital',
    kunci_huruf: 'D',
    pembahasan: 'Operator Google filetype:pdf menyaring hasil pencarian khusus untuk dokumen berekstensi .pdf.'
  }
];

export const getSoalRemidiByNo = (nomor) => {
  const num = parseInt(nomor, 10);
  return SOAL_REMIDI_POOL.find((s) => s.nomor === num) || null;
};

export const shuffleSoal = (array = SOAL_REMIDI_POOL) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export const shuffleOpsi = (opsiArray = []) => {
  const arr = [...opsiArray];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export const hitungNilaiRemidi = (jawabanMap = {}, soalList = SOAL_REMIDI_POOL, bobotNilai = 100) => {
  let benar = 0;
  let salah = 0;
  let kosong = 0;
  const totalSoal = soalList.length || 50;

  soalList.forEach((s) => {
    const ans = jawabanMap[s.id];
    if (!ans || String(ans).trim() === '') {
      kosong++;
    } else if (String(ans).trim() === String(s.kunci).trim()) {
      benar++;
    } else {
      salah++;
    }
  });

  const persentase = totalSoal > 0 ? Math.round((benar / totalSoal) * 100) : 0;
  const skor = totalSoal > 0 ? Math.round((benar / totalSoal) * bobotNilai) : 0;

  return {
    benar,
    salah,
    kosong,
    totalSoal,
    persentase,
    skor
  };
};

export const KUNCI_ESAI_SAS_2026 = [
  {
    nomor: 1,
    judul: 'Soal Esai 1 — Pemotongan Kayu Kibo & Koko',
    jawabanSeharusnya:
      'Total kebutuhan: 5×4 cm + 5×3 cm = 35 cm. Pembagian optimal per batang 10 cm:\n• Batang 1: 4 + 3 + 3 = 10 cm (sisa 0)\n• Batang 2: 4 + 3 + 3 = 10 cm (sisa 0)\n• Batang 3: 4 + 4 = 8 cm (sisa 2)\n• Batang 4: 4 + 3 = 7 cm (sisa 3)\nKesimpulan: Minimal 4 batang kayu 10 cm.',
  },
  {
    nomor: 2,
    judul: 'Soal Esai 2 — Pengelompokan Perangkat Keras (IPO)',
    jawabanSeharusnya:
      '• Input Device (Masukan): Keyboard dan Mouse\n• Process Device (Pemroses): Processor (CPU) dan Memori RAM\n• Output Device (Keluaran): Monitor dan Printer',
  },
  {
    nomor: 3,
    judul: 'Soal Esai 3 — Kode ASCII "Z" ke Biner 8-Bit',
    jawabanSeharusnya:
      'Huruf "A" = 65, maka huruf "Z" (ke-26) = 65 + 25 = 90.\nKonversi 90 ke biner 8-bit: 90 = 64 + 16 + 8 + 2 -> 01011010.',
  },
  {
    nomor: 4,
    judul: 'Soal Esai 4 — Jenis Berkas & Aplikasi Pembuka',
    jawabanSeharusnya:
      '1) Laporan_Cerpen.docx: Dokumen teks (Microsoft Word / Google Docs)\n2) Tabel_Kas_Kelas.xlsx: Lembar kerja angka (Microsoft Excel / Google Sheets)\n3) Foto_Upacara.jpg: Citra/gambar digital (Photos / Paint / Photoshop)\n4) Slide_Presentasi.pptx: Salindia presentasi (PowerPoint / Google Slides)',
  },
  {
    nomor: 5,
    judul: 'Soal Esai 5 — Beban Memori Penuh & Penanganannya',
    jawabanSeharusnya:
      'Komponen memori yang penuh adalah RAM (Random Access Memory). Tindakan tepat: Menutup sebagian tab browser dan aplikasi berat yang tidak dipakai, atau menghentikan program macet lewat Task Manager.',
  },
];
