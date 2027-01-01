import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai/study-assistant', async (req, res) => {
    try {
      const { prompt, mode, history } = req.body as {
        prompt?: string;
        mode?: 'general' | 'summary' | 'quiz' | 'plan';
        history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      };

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Please enter a message or paste your notes.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured yet. Open Settings > Secrets in AI Studio to connect your Gemini API key.',
        });
        return;
      }

      const modeInstructions: Record<string, string> = {
        general:
          'Answer clearly as a calm, sharp engineering study partner. Use concise headings and bullet points where helpful.',
        summary:
          'Distill the pasted notes into crisp structured sections: Core Idea, Key Definitions/Formulas, and Exam Takeaways.',
        quiz:
          'Generate 4 active-recall flashcards or multiple-choice quiz questions based on the pasted notes, each followed by a concise Answer.',
        plan:
          'Create a practical, time-blocked study plan with focused Pomodoro intervals, practice milestones, and a quick revision checklist.',
      };

      const systemInstruction = [
        'You are the Campus Flow Study Assistant, helping university Computer Science and Engineering students learn faster.',
        'Keep answers concise, structured, accurate, and easy to scan in a chat panel.',
        'Avoid unnecessary fluff, emojis, or overly long walls of text.',
        modeInstructions[mode || 'general'] || modeInstructions.general,
      ].join(' ');

      const safeHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .filter(
              (m) =>
                m &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.content === 'string' &&
                m.content.trim().length > 0
            )
        : [];

      const conversationContext =
        safeHistory.length > 0
          ? safeHistory
              .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content.slice(0, 1200)}`)
              .join('\n\n') + `\n\nStudent: ${prompt.trim()}`
          : prompt.trim();

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: conversationContext,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const message = errorObj?.message || 'Unable to reach Gemini right now.';

      if (status === 400 || status === 403) {
        res.status(status).json({
          error: 'API key check failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: 'Rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Campus Flow server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Campus Flow server:', err);
  process.exit(1);
});
