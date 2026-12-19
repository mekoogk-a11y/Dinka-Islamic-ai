import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { APPROVED_KNOWLEDGE_BASE } from './src/data/knowledgeBase.ts';
import { retrieveKnowledgeDocs } from './src/utils/rag.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a minute and try again.' },
});

const GEMINI_MODEL = 'gemini-helium';

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getDefaultProvider(): 'gemini' | 'openai' {
  const configured = (process.env.AI_PROVIDER || '').toLowerCase();
  if (configured === 'openai' && process.env.OPENAI_API_KEY?.trim()) {
    return 'openai';
  }
  if (!process.env.GEMINI_API_KEY?.trim() && process.env.OPENAI_API_KEY?.trim()) {
    return 'openai';
  }
  return 'gemini';
}

const ChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  dialect: z.string().trim().min(1).max(60).default('padang'),
  provider: z.enum(['gemini', 'openai']).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(12)
    .optional(),
});

function buildSystemInstruction(dialect: string, ragContext: string): string {
  return [
    'You are the educational Islamic assistant for DINKA ISLAM AI ("Islamic Knowledge in the Dinka Language").',
    `The learner selected the "${dialect}" Dinka dialect.`,
    '',
    'CRITICAL RELIGIOUS & LINGUISTIC ACCURACY RULES:',
    '1. Base all answers strictly on the Quran, authentic Sunnah, and established Sunni scholarship.',
    '2. Cite exact references provided in the Approved Knowledge Context whenever available (Surah:Ayah, Hadith collection + number).',
    '3. NEVER invent Quranic verses, Hadith narrations, scholar quotes, or fabricated religious rulings.',
    '4. Clearly distinguish original Arabic Quran/Hadith text from English meanings and educational explanations.',
    '5. IMPORTANT FOR DINKA: Do NOT pretend AI-generated Dinka translations are verified religious translations. Whenever offering Dinka phrasing or key words, explicitly label them "[Draft — awaiting native Dinka speaker review]" and keep the explanation clear, simple, and beginner-friendly (mixing plain English with short Arabic terms and clearly labeled Dinka notes only where appropriate).',
    '6. Distinguish established consensus from areas of scholarly difference.',
    '7. If a question requires a qualified Mufti or personal fatwa (divorce, inheritance, complex finance, medical exemptions), politely recommend consulting a qualified Islamic scholar or local Imam.',
    '8. If reliable information is not available in the context or established knowledge, state so openly.',
    '9. Communicate with warmth, humility, and respect for beginners and new Muslims.',
    '',
    'APPROVED KNOWLEDGE CONTEXT (Retrieved via RAG):',
    ragContext || 'No direct database match found; rely strictly on universally established Sunni fundamentals and state when a scholar should be consulted.',
  ].join('\n');
}

app.get('/api/providers', (_req, res) => {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  res.json({
    defaultProvider: getDefaultProvider(),
    providers: {
      gemini: {
        configured: Boolean(geminiKey),
        model: GEMINI_MODEL,
        label: 'Google Gemini (Server-side)',
      },
      openai: {
        configured: Boolean(openaiKey),
        model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
        label: 'OpenAI API (Server-side)',
      },
    },
    voiceStatus: {
      dinkaSttAvailable: false,
      dinkaTtsAvailable: false,
      note: 'Text-based learning is active. Dinka speech-to-text and text-to-speech require a verified compatible voice provider and are prepared in the architecture for future integration.',
    },
  });
});

app.get('/api/knowledge/search', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 200) : '';
  const docs = retrieveKnowledgeDocs(q, APPROVED_KNOWLEDGE_BASE, 6);
  res.json({ results: docs });
});

app.post('/api/chat', apiLimiter, async (req, res) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid question (1–2000 characters).' });
    return;
  }

  const { message, dialect, history = [] } = parsed.data;
  const requestedProvider = parsed.data.provider ?? getDefaultProvider();

  // Retrieve approved RAG sources first
  const retrievedDocs = retrieveKnowledgeDocs(message, APPROVED_KNOWLEDGE_BASE, 4);
  const citations = retrievedDocs.map((doc) => ({
    title: doc.title,
    reference: doc.reference,
    sourceType: doc.sourceType,
    arabicText: doc.arabicText,
    dinkaReviewStatus: doc.dinkaReviewStatus,
  }));

  const ragContext = retrievedDocs
    .map(
      (doc, idx) =>
        `[Source ${idx + 1}] ${doc.title} | Ref: ${doc.reference}${doc.arabicText ? ` | Arabic: ${doc.arabicText}` : ''} | Content: ${doc.content}`,
    )
    .join('\n\n');

  const systemInstruction = buildSystemInstruction(dialect, ragContext);

  const historyText = history
    .slice(-8)
    .map((h) => `${h.role === 'user' ? 'Learner' : 'Assistant'}: ${h.content}`)
    .join('\n\n');

  const composedInput = historyText
    ? `Previous conversation:\n${historyText}\n\nLearner's new question:\n${message}`
    : message;

  if (requestedProvider === 'openai') {
    const openaiKey = process.env.OPENAI_API_KEY?.trim();
    if (!openaiKey) {
      res.status(503).json({
        error:
          'OpenAI is selected, but OPENAI_API_KEY is not configured in the server environment yet. Set OPENAI_API_KEY in your server Secrets / environment variables, or switch the provider selector to Gemini.',
        provider: 'openai',
        citations,
      });
      return;
    }

    const openaiModel = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: openaiModel,
          messages: [
            { role: 'system', content: systemInstruction },
            ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: message },
          ],
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        console.error('OpenAI upstream error:', response.status, errBody.slice(0, 300));
        res.status(response.status === 401 ? 502 : response.status).json({
          error:
            response.status === 401
              ? 'OpenAI rejected the configured server API key. Please check OPENAI_API_KEY in your server Secrets.'
              : `OpenAI API returned an error (${response.status}). Please try again or switch to Gemini.`,
          provider: 'openai',
          citations,
        });
        return;
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'OpenAI returned an empty response. Please try rephrasing your question.',
          provider: 'openai',
          citations,
        });
        return;
      }

      res.json({
        reply,
        provider: 'openai',
        model: openaiModel,
        citations,
      });
      return;
    } catch (err) {
      console.error('OpenAI request failed:', err);
      res.status(502).json({
        error: 'Unable to reach OpenAI right now. Please try again shortly.',
        provider: 'openai',
        citations,
      });
      return;
    }
  }

  // Gemini provider via @google/genai Interactions API
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured in the server environment. Please configure GEMINI_API_KEY in Settings > Secrets.',
      provider: 'gemini',
      citations,
    });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: composedInput,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        error: 'The AI model returned an empty response. Please try asking again.',
        provider: 'gemini',
        citations,
      });
      return;
    }

    res.json({
      reply,
      provider: 'gemini',
      model: GEMINI_MODEL,
      citations,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Gemini interaction error:', msg);
    const isKeyError = msg.includes('API_KEY') || msg.includes('PERMISSION_DENIED') || msg.includes('403');
    res.status(isKeyError ? 502 : 500).json({
      error: isKeyError
        ? 'The Gemini server API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.'
        : 'The Islamic AI assistant encountered a temporary error. Please review the retrieved verified sources below or try again.',
      provider: 'gemini',
      citations,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`DINKA ISLAM AI server running on http://localhost:${port}`);
  });
}

void startServer();
