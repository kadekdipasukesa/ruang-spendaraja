/* global process */
import { GoogleGenAI } from '@google/genai';
import { buildLjkPrompt, sanitizeLjkResult, generateLjkWithFallback } from '../_ljkPrompt.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '25mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({
      error: `Method ${req.method} Not Allowed`,
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'API Key Gemini (GEMINI_API_KEY) belum dikonfigurasi di environment server!',
      });
    }

    const { imageBase64, mimeType, mode } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({
        error: 'Gambar LJK tidak ditemukan dalam data request.',
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const promptText = buildLjkPrompt(mode);

    const { responseText } = await generateLjkWithFallback({
      ai,
      imageBase64,
      mimeType,
      promptText,
      customModel: process.env.GEMINI_VISION_MODEL,
      logger: console,
    });

    const parsed = sanitizeLjkResult(JSON.parse(responseText), mode);
    return res.status(200).json(parsed);
  } catch (error) {
    console.error('Error analyzing LJK with Gemini on Vercel:', error);
    return res.status(500).json({
      error: error.message || 'Gagal menganalisis LJK dengan Gemini.',
    });
  }
}
