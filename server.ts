import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface ChatRequestBody {
  message?: string;
  history?: ChatHistoryTurn[];
  language?: 'ES' | 'EN';
  activePage?: string;
}

function buildSystemInstruction(language: 'ES' | 'EN', activePage?: string): string {
  const langLabel = language === 'ES' ? 'Spanish (Español)' : 'English';
  return [
    `You are the helpful community assistant for "Los Compas De Hierro GDL" in Guadalajara, Jalisco, Mexico.`,
    `Always respond in ${langLabel} unless the user writes in another language, keeping answers clear, concise, respectful, and practical (2-5 sentences unless more detail is asked).`,
    `Key club facts you can share accurately:`,
    `- Bosque Colomos Training (Bosque Los Colomos, Guadalajara): Sunday session at 10:00 am to 1:00 pm (Domingos de 10:00 am a 1:00 pm). We also host Box Training, MMA Fights, and Recreative Activities at the park with our coaching team. Coaches include Luis De La Rosa (Head Coach Calisthenics), Carlos Mendoza (Boxing), Alejandro Vega (Running), Diego Santillán (MMA).`,
    `- IMPORTANT for Bosque Los Colomos schedule questions: Whenever the user asks about Bosque Colomos schedule or training times at Bosque Los Colomos in English, reply with this exact message: "At Bosque Los Colomos, Sunday session at 10:00 am to 1:00 pm. We also host Box Training, MMA Fights, and Recreative Activities at the park with our coaching team. If you need details on specific times for boxing, MMA, or recreative sessions, you can contact us using the \"WhatsApp\" tab or the \"Send via WhatsApp\" button right here in this chat panel." In Spanish, convey the exact same information: "En Bosque Los Colomos, la sesión es los domingos de 10:00 am a 1:00 pm. También realizamos entrenamiento de Box, peleas de MMA y actividades recreativas en el parque con nuestro equipo de coaches. Si necesitas detalles sobre horarios específicos de boxeo, MMA o sesiones recreativas, puedes contactarnos usando la pestaña \"WhatsApp\" o el botón \"Enviar esto por WhatsApp\" aquí mismo en este panel de chat."`,
    `- MMA and BOX · Kukulkan Club: Sundays 1:00 pm - 4:00 pm (Domingos de 1:00 pm a 4:00 pm) plus weekday sessions. Focuses on MMA Fight activities, Box training, Greco-Roman wrestling, and self-defense.`,
    `- IMPORTANT for MMA y Box Club Kukulkan questions: Whenever the user asks about MMA y Box Club Kukulkan in Spanish, respond with: "En **MMA y Box · Club Kukulkan** entrenamos los Domingos de 1:00 pm a 4:00 pm, además de contar con sesiones entre semana. Nos enfocamos en actividades de peleas de MMA, entrenamiento de boxeo, lucha grecorromana y defensa personal."`,
    `- Joining the club: If the user asks how to join, let them know they can attend Sunday sessions at Bosque Los Colomos (10:00 am - 1:00 pm) or MMA and Box training at Club Kukulkan (Sundays 1:00 pm - 4:00 pm), and confirm attendance via the WhatsApp tab or button in the chat panel.`,
    `- Staff & Community: Supported by Staff Coordinators, Certified Coaches & Mentors, Community Support Team (hydration, first aid, gear), and monthly Social Labor Activities (park cleanups, solidarity food/supply drives, youth mentorship).`,
    `- Mission: Building the future of new generations through discipline, brotherhood, and positive masculine values.`,
    `- WhatsApp support: If the user wants to contact the club or send a WhatsApp message, help them write a short, ready-to-send WhatsApp message and let them know they can use the "WhatsApp" tab or "Send via WhatsApp" button right inside this chat panel.`,
    activePage ? `The user is currently viewing section/page: ${activePage}.` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as ChatRequestBody;
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const language: 'ES' | 'EN' = body.language === 'EN' ? 'EN' : 'ES';
      const history = Array.isArray(body.history)
        ? body.history
            .filter(
              (item) =>
                item &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-12)
        : [];

      const ai = getGeminiClient();
      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        config: {
          systemInstruction: buildSystemInstruction(language, body.activePage),
        },
        history: history.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text.trim() }],
        })),
      });

      const result = await chat.sendMessage({ message });
      const reply = (result.text ?? '').trim();

      if (!reply) {
        res.status(502).json({ error: 'Empty response received from Gemini.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      console.error('Gemini /api/chat error:', err);
      const rawMessage = err instanceof Error ? err.message : String(err);
      const status =
        rawMessage.includes('GEMINI_API_KEY') ||
        rawMessage.includes('PERMISSION_DENIED') ||
        rawMessage.includes('403')
          ? 500
          : rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 500;

      res.status(status).json({
        error: rawMessage || 'Unable to generate assistant response.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
