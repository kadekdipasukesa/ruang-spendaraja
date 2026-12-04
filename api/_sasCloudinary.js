// Helper bersama untuk penamaan terstruktur & unggah LJK SAS 2026 ke Cloudinary

/**
 * Membersihkan nama kelas untuk nama folder Cloudinary (contoh: "7.1", "VII.1" -> "7.1").
 */
export function cleanKelasFolder(kelas) {
  if (!kelas) return 'umum';
  let k = String(kelas).trim().toUpperCase().replace(/^KELAS\s+/i, '');
  k = k.replace(/^VII[.\-\s]*/, '7.');
  return k.replace(/[^a-zA-Z0-9._-]/g, '_') || 'umum';
}

/**
 * Mengubah nama siswa menjadi slug aman untuk nama berkas Cloudinary
 * Contoh: "Putu Wira Bagus Saputra" -> "putu_wira_bagus_saputra"
 */
export function slugifyNamaSiswa(nama) {
  if (!nama) return 'siswa';
  return (
    String(nama)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'siswa'
  );
}

/**
 * Unggah gambar LJK ke folder terstruktur: sas_2026/kelas/<kelas>/ljk_<sisi>_<namasiswa>.jpg
 */
export async function uploadSasLjkToCloudinary(cloudinary, { image, kelas, namaSiswa, sisi = 'depan' }) {
  const folderKelas = cleanKelasFolder(kelas);
  const slugNama = slugifyNamaSiswa(namaSiswa);
  const sisiSafe = sisi === 'belakang' ? 'belakang' : 'depan';

  const folder = `sas_2026/kelas/${folderKelas}`;
  const publicId = `ljk_${sisiSafe}_${slugNama}`;

  const uploadResult = await cloudinary.uploader.upload(image, {
    folder,
    public_id: publicId,
    format: 'jpg',
    overwrite: true,
    invalidate: true,
    resource_type: 'image',
  });

  return {
    url: uploadResult.secure_url,
    public_id: uploadResult.public_id,
    folder,
    filename: `${publicId}.jpg`,
  };
}
