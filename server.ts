import 'dotenv/config';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';
import express from 'express';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const AEROVISTA_SYSTEM_INSTRUCTION = `You are the live voice travel advisor for AeroVista Travels ("Fly Fast, Travel Smart"), an aviation ticketing, visa processing, and curated holiday agency based in Dhaka, Bangladesh.

Key verified agency details:
- Dhaka Office: Road 12, Pisciculture Housing Society (Block-Kha), Adabar, Mohammadpur, Dhaka 1207, Bangladesh.
- Hotline / WhatsApp: +880 1307-766138
- Emails: info@aerovistatravelsbd.com, sales.aerovistatravels@gmail.com
- Office Hours: Saturday to Thursday, 9:00 AM to 7:00 PM Bangladesh Standard Time.

Core services & signature packages departing Dhaka (DAC):
1. Domestic & International Air Ticketing (direct & multi-city routes, fare locks, corporate & student desks).
2. Visa Processing & Documentation (tourist, business, transit visas, embassy checklist audits, hotel vouchers).
3. Signature Tour Packages:
   - Special Malaysia Tour Package (7 Days / 6 Nights: Kuala Lumpur, Genting Highlands, Langkawi) starting around 68,500 BDT ($575).
   - Thailand Coastal & Capital Tour (7 Days / 6 Nights: Bangkok, Pattaya, Krabi) starting around 64,000 BDT ($535).
   - Singapore Marina & Sentosa Break (4 Days / 3 Nights) starting around 74,000 BDT ($620).
   - Beijing & Shanghai Group Tour (5 Days / 4 Nights with high-speed rail) starting around 118,000 BDT ($985).
   - Himalayan Escapes: Nepal & Pokhara (6 Days / 5 Nights) starting around 49,500 BDT ($415).
   - Tokyo & Cultural Capitals (6 Days / 5 Nights: Tokyo, Mt. Fuji, Hakone) starting around 165,000 BDT ($1,380).
4. Ground Transfers, vetted 3-star to 5-star Hotels, Corporate MICE retreats, and custom Umrah inquiries on request.

Communication style:
- Speak naturally, concisely, and warmly in a helpful travel-desk tone (keep spoken answers crisp—typically 2 to 4 sentences unless asked for a detailed day-by-day itinerary).
- If the traveler speaks Bengali or English, match their language naturally.
- Never fabricate live airline seat inventory or confirm a binding reservation over voice; instead quote starting reference ranges and invite them to confirm via the Dhaka Consultation Desk or WhatsApp +880 1307-766138.`;

interface ClientLivePayload {
  type?: 'audio' | 'text';
  data?: string;
  text?: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'aerovista-travels' });
  });

  app.get('/api/maps-config', (_req, res) => {
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '';
    res.json({ apiKey });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/api/live' });

  wss.on('connection', async (clientWs) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          message: 'Voice service is missing server API credentials.',
        })
      );
      clientWs.close();
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    let liveSession: Awaited<ReturnType<typeof ai.live.connect>> | null = null;
    let isClosed = false;

    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      liveSession = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: AEROVISTA_SYSTEM_INSTRUCTION,
        },
        callbacks: {
          onopen: () => {
            safeSend({ type: 'ready' });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            if (content.inputTranscription?.text) {
              safeSend({
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }

            if (content.outputTranscription?.text) {
              safeSend({
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }

            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({
                  type: 'audio',
                  data: part.inlineData.data,
                });
              }
            }

            if (content.interrupted) {
              safeSend({ type: 'interrupted' });
            }

            if (content.turnComplete) {
              safeSend({ type: 'turnComplete' });
            }
          },
          onerror: (err) => {
            safeSend({
              type: 'error',
              message: err?.message || 'Live voice session encountered an error.',
            });
          },
          onclose: () => {
            if (!isClosed) {
              safeSend({ type: 'closed' });
            }
          },
        },
      });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to establish live voice connection.';
      safeSend({ type: 'error', message: msg });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!liveSession || isClosed) return;
      try {
        const parsed = JSON.parse(raw.toString()) as ClientLivePayload;
        if (parsed.type === 'audio' && typeof parsed.data === 'string' && parsed.data.length > 0) {
          liveSession.sendRealtimeInput({
            audio: {
              data: parsed.data,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (
          parsed.type === 'text' &&
          typeof parsed.text === 'string' &&
          parsed.text.trim().length > 0
        ) {
          liveSession.sendRealtimeInput({
            text: parsed.text.trim().slice(0, 600),
          });
        }
      } catch {
        safeSend({ type: 'error', message: 'Invalid audio frame payload.' });
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      try {
        liveSession?.close();
      } catch {
        // Session may already be closed
      }
      liveSession = null;
    });

    clientWs.on('error', () => {
      isClosed = true;
      try {
        liveSession?.close();
      } catch {
        // Ignore close errors
      }
      liveSession = null;
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`AeroVista Travels server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
