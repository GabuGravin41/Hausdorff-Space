import { VercelRequest, VercelResponse } from '@vercel/node';

// Vercel serverless function that proxies the Virtual Colloquium's requests to OpenRouter.
// The API key stays on the server. The model, token cap and input size are fixed here so the
// endpoint cannot be used as an open proxy to arbitrary (possibly paid) models.

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const ALLOWED_MODEL = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat';
const MAX_TOKENS = 1500;
const MAX_INPUT_CHARS = 12000;

type Message = { role: 'system' | 'user'; content: string };

function sanitize(body: unknown): { messages: Message[]; temperature: number } | null {
  if (!body || typeof body !== 'object') return null;
  const { messages, temperature } = body as { messages?: unknown; temperature?: unknown };
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 4) return null;
  let total = 0;
  const clean: Message[] = [];
  for (const m of messages) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== 'system' && role !== 'user') || typeof content !== 'string') return null;
    total += content.length;
    clean.push({ role, content });
  }
  if (total > MAX_INPUT_CHARS) return null;
  const t = typeof temperature === 'number' && temperature >= 0 && temperature <= 1.5 ? temperature : 0.7;
  return { messages: clean, temperature: t };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  if (!OPENROUTER_API_KEY) {
    console.error('Missing OPENROUTER_API_KEY environment variable');
    return res.status(500).json({ error: 'API key not configured' });
  }

  const payload = sanitize(req.body);
  if (!payload) return res.status(400).json({ error: 'Invalid request: send 1–4 system/user messages, at most 12,000 characters in total.' });

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: ALLOWED_MODEL, max_tokens: MAX_TOKENS, ...payload }),
    });
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
