import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { getStoryById } from './src/data/stories.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const TTS_VOICE = 'Zephyr';
const TTS_STYLE =
  'Warm, gentle, expressive bedtime storyteller reading clearly and affectionately to a young child at a calm unhurried pace.';

// Cache synthesized WAV buffers in memory keyed by pageId so replays are instant.
const ttsCache = new Map<string, Buffer>();
const inFlightTts = new Map<string, Promise<Buffer>>();

async function synthesizeStoryAudio(pageId: string, script: string): Promise<Buffer> {
  const cached = ttsCache.get(pageId);
  if (cached) {
    return cached;
  }

  const pending = inFlightTts.get(pageId);
  if (pending) {
    return pending;
  }

  const promise = (async () => {
    if (!process.env.GEMINI_API_KEY) {
      const missingKeyErr = new Error(
        'Narration is unavailable because the API key is not configured.'
      );
      (missingKeyErr as Error & { status?: number }).status = 503;
      throw missingKeyErr;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: script,
          annotations: [
            {
              type: 'speech_metadata',
              style: TTS_STYLE,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice: TTS_VOICE,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      throw new Error('No narration audio was returned for this page.');
    }

    const wavBuffer = Buffer.from(audio.data, 'base64');
    ttsCache.set(pageId, wavBuffer);
    return wavBuffer;
  })();

  inFlightTts.set(pageId, promise);
  try {
    return await promise;
  } finally {
    inFlightTts.delete(pageId);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tts', async (req: Request, res: Response) => {
    const rawPageId = typeof req.body?.pageId === 'string' ? req.body.pageId.trim() : '';
    const story = getStoryById(rawPageId);

    if (!story) {
      res.status(400).json({ error: 'Invalid story page requested.' });
      return;
    }

    try {
      const wavBuffer = await synthesizeStoryAudio(story.id, story.narrationScript);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(wavBuffer);
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400 && errorObj.status < 600
          ? errorObj.status
          : 500;
      const message =
        errorObj?.message || 'Unable to generate narration right now. Please try again.';
      console.error(`[TTS Error] pageId=${story.id} status=${status}:`, message);
      res.status(status).json({ error: message });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Candy-Colored Bedtime Tales server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
