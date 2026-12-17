import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

// Load local env vars when running the Express dev proxy.
dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
const PORT = 3001;
const MAX_TOKENS = 1500;
const MAX_INPUT_CHARS = 12000;

function sanitize(body) {
  if (!body || typeof body !== 'object') return null;
  const { messages, temperature } = body;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 4) return null;
  let total = 0;
  const clean = [];
  for (const m of messages) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m;
    if ((role !== 'system' && role !== 'user') || typeof content !== 'string') return null;
    total += content.length;
    clean.push({ role, content });
  }
  if (total > MAX_INPUT_CHARS) return null;
  const t =
    typeof temperature === 'number' && Number.isFinite(temperature) && temperature >= 0 && temperature <= 1.5
      ? temperature
      : 0.7;
  return { messages: clean, temperature: t };
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '32kb' }));
app.options('/api/openrouter', cors());

// OpenRouter proxy endpoint
app.post('/api/openrouter', async (req, res) => {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY;
    
    if (!apiKey) {
      console.error('OpenRouter API key not found');
      return res.status(500).json({ error: 'API configuration missing' });
    }

    const payload = sanitize(req.body);
    if (!payload) {
      return res.status(400).json({
        error: 'Invalid request: send 1–4 system/user messages, at most 12,000 characters in total.',
      });
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      // Mirror the production function: fixed model and token cap.
      body: JSON.stringify({
        messages: payload.messages,
        temperature: payload.temperature,
        model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
        max_tokens: MAX_TOKENS,
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    const rawBody = await response.text();

    if (!response.ok) {
      console.error(`OpenRouter upstream error (${response.status}):`, rawBody || '[empty body]');
    }

    res.status(response.status);

    if (contentType.includes('application/json')) {
      if (!rawBody) {
        return res.json({ error: `Upstream returned empty JSON response (status ${response.status})` });
      }
      try {
        return res.json(JSON.parse(rawBody));
      } catch {
        // If upstream claims JSON but sends invalid payload, forward safely.
        return res.json({ error: 'Invalid JSON response from upstream provider', raw: rawBody });
      }
    }

    return res.send(rawBody || '');
  } catch (error) {
    console.error('Proxy error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
