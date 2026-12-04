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
    const { imageBase64, mimeType, mode, essayAnswers, provider = 'free' } = req.body || {};
    const hasEssayText =
      mode === 'esai_saja' &&
      essayAnswers &&
      Object.values(essayAnswers).some((v) => String(v || '').trim().length > 0);

    if (!imageBase64 && !hasEssayText) {
      return res.status(400).json({
        error: 'Gambar LJK atau teks jawaban esai wajib disertakan dalam data request.',
      });
    }

    const promptText = buildLjkPrompt(mode, essayAnswers);

    const { responseText, usedModel, usedProvider, usedKeyLabel } = await generateLjkWithFallback({
      GoogleGenAIClass: GoogleGenAI,
      env: process.env,
      imageBase64: imageBase64 || null,
      mimeType,
      promptText,
      customModel: process.env.GEMINI_VISION_MODEL,
      provider,
      logger: console,
    });

    const parsed = sanitizeLjkResult(JSON.parse(responseText), mode, essayAnswers);
    parsed._meta = { usedModel, usedProvider, usedKeyLabel };
    return res.status(200).json(parsed);
  } catch (error) {
    console.error('Error analyzing LJK with Gemini on Vercel:', error);
    return res.status(500).json({
      error: error.message || 'Gagal menganalisis LJK dengan Gemini.',
    });
  }
}
