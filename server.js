const express = require('express');
const path = require('path');

// Polyfill fetch for Node < 18 using undici if available
try {
  if (typeof fetch === 'undefined') {
    const { fetch: undiciFetch, Headers, Request, Response } = require('undici');
    global.fetch = undiciFetch;
    global.Headers = Headers;
    global.Request = Request;
    global.Response = Response;
  }
} catch (e) {
  // undici not installed; if Node >= 18, global fetch exists
}

const app = express();
const PORT = process.env.PORT || 3000;

// JSON parsing
app.use(express.json({ limit: '1mb' }));

// Mount API route using the Vercel-style handler
const geminiHandler = require('./api/gemini.js');
app.options('/api/gemini', (req, res) => geminiHandler(req, res));
app.post('/api/gemini', (req, res) => geminiHandler(req, res));

// Serve static files
app.use(express.static(__dirname, { extensions: ['html'] }));

// SPA fallback to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Conscious app running at http://localhost:${PORT}`);
});

