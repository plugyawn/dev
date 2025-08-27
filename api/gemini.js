// Vercel Serverless Function: Proxy to Google Gemini API
// Reads API key from env GEMINI_API_KEY and forwards prompts securely.

const DEFAULT_MODEL = 'gemini-1.5-flash';

function setCors(res, origin) {
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || '*';
  setCors(res, origin);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is not configured with GEMINI_API_KEY' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { prompt, generationConfig, model } = body;

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "prompt"' });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || DEFAULT_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    // Abort after 30s
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: generationConfig || { temperature: 0.8, maxOutputTokens: 1024 },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const data = await upstream.json();

    if (!upstream.ok) {
      const status = upstream.status;
      return res.status(status).json({ error: 'Gemini upstream error', details: data });
    }

    const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;

    if (!text) {
      return res.status(502).json({ error: 'Invalid response format from Gemini', details: data });
    }

    return res.status(200).json({ text: String(text).trim() });
  } catch (err) {
    const message = err && err.name === 'AbortError' ? 'Request timed out' : (err && err.message) || 'Unknown error';
    return res.status(500).json({ error: 'Proxy failure', message });
  }
};

