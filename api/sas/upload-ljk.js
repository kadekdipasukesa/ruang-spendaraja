/* global process */
import { v2 as cloudinary } from 'cloudinary';
import { uploadSasLjkToCloudinary } from '../_sasCloudinary.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'cjt4xpst',
  api_key: process.env.CLOUDINARY_API_KEY || '646749617121989',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'Tvd_jQ0prLApU09DlY0OC1XiaEo',
  secure: true,
});

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({
      status: 'error',
      error: `Method ${req.method} Not Allowed`,
    });
  }

  try {
    const { image, kelas, namaSiswa, sisi } = req.body || {};
    if (!image || !namaSiswa) {
      return res.status(400).json({
        status: 'error',
        error: 'Data gambar dan namaSiswa wajib disertakan.',
      });
    }

    const result = await uploadSasLjkToCloudinary(cloudinary, {
      image,
      kelas: kelas || 'umum',
      namaSiswa,
      sisi: sisi || 'depan',
    });

    return res.status(200).json({
      status: 'success',
      ...result,
    });
  } catch (err) {
    console.error('Error uploading SAS LJK to Cloudinary:', err);
    return res.status(500).json({
      status: 'error',
      error: 'Gagal mengunggah foto LJK ke Cloudinary: ' + (err.message || err.toString()),
    });
  }
}
