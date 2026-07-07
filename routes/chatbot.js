const express = require('express');
const axios = require('axios');

const router = express.Router();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const CHATBOT_PROVIDER = (process.env.CHATBOT_PROVIDER || '').toLowerCase(); // 'gemini' | 'openai' | ''
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

async function callOpenAI(message, context) {
  if (!OPENAI_API_KEY) throw new Error('OPENAI_API_KEY not configured');
  const system = 'You are Schedulify, a helpful assistant for a college timetable scheduler web app. Keep responses concise and directly helpful to scheduling tasks. If asked to perform actions, provide clear steps.';
  const user = buildPrompt(message, context);
  const url = 'https://api.openai.com/v1/chat/completions';
  const res = await axios.post(url, {
    model: 'gpt-3.5-turbo-0125',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ],
    temperature: 0.3,
    max_tokens: 400
  }, {
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    timeout: 15000
  });
  const reply = res.data && res.data.choices && res.data.choices[0] && res.data.choices[0].message && res.data.choices[0].message.content;
  return (reply && String(reply).trim()) || 'I had trouble generating a response. Please try again.';
}

async function callGemini(message, context) {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not configured');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${GEMINI_API_KEY}`;
  const text = buildPrompt(message, context);
  const res = await axios.post(url, {
    contents: [{ role: 'user', parts: [{ text }] }]
  }, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000
  });
  const candidates = res.data && res.data.candidates;
  let reply = null;
  if (Array.isArray(candidates) && candidates[0] && candidates[0].content && Array.isArray(candidates[0].content.parts)) {
    const parts = candidates[0].content.parts;
    // Prefer first text part
    const textPart = parts.find(p => typeof p.text === 'string');
    reply = textPart ? textPart.text : (parts[0] && parts[0].text);
  }
  return (reply && String(reply).trim()) || 'I had trouble generating a response. Please try again.';
}

function buildPrompt(message, context) {
  const role = (context && context.userRole) || 'guest';
  const page = (context && context.page) || '/';
  return `User role: ${role}\nPage: ${page}\n\nUser: ${message}\n\nRespond as a concise assistant for timetable scheduling (max ~5 sentences).`;
}

router.get('/status', async (req, res) => {
  const services = {
    openaiConfigured: Boolean(OPENAI_API_KEY),
    geminiConfigured: Boolean(GEMINI_API_KEY)
  };
  const online = services.openaiConfigured || services.geminiConfigured;
  let pref = 'none';
  if (CHATBOT_PROVIDER === 'gemini' && services.geminiConfigured) pref = 'gemini';
  else if (CHATBOT_PROVIDER === 'openai' && services.openaiConfigured) pref = 'openai';
  else if (services.geminiConfigured) pref = 'gemini';
  else if (services.openaiConfigured) pref = 'openai';
  res.json({ status: online ? 'online' : 'offline', services, providerPreference: pref, geminiModel: GEMINI_MODEL });
});

router.get('/config', (req, res) => {
  let pref = 'none';
  if (CHATBOT_PROVIDER === 'gemini' && GEMINI_API_KEY) pref = 'gemini';
  else if (CHATBOT_PROVIDER === 'openai' && OPENAI_API_KEY) pref = 'openai';
  else if (GEMINI_API_KEY) pref = 'gemini';
  else if (OPENAI_API_KEY) pref = 'openai';
  res.json({ providerPreference: pref, geminiModel: GEMINI_MODEL });
});

router.get('/suggestions', (req, res) => {
  res.json({
    suggestions: [
      'Generate an optimal timetable for Batch A',
      'Resolve scheduling conflicts for Physics',
      'Suggest best time slots for Math in CR101',
      'Summarize faculty workload by subject'
    ]
  });
});

router.get('/test-services', async (req, res) => {
  const services = {
    openaiConfigured: Boolean(OPENAI_API_KEY),
    geminiConfigured: Boolean(GEMINI_API_KEY)
  };
  // Light-touch test: do not call external APIs to avoid costs; just report configuration
  res.json({ success: services.openaiConfigured || services.geminiConfigured, services });
});

router.post('/chat', async (req, res) => {
  try {
    const { message, context } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Invalid message' });
    }
    let reply = null;
    let provider = null;

    // Determine preference order
    const tryGeminiFirst = (CHATBOT_PROVIDER === 'gemini' && GEMINI_API_KEY)
      || (CHATBOT_PROVIDER !== 'openai' && GEMINI_API_KEY); // default prefer gemini if available

    const attemptOpenAI = async () => {
      if (!OPENAI_API_KEY) return null;
      provider = 'openai';
      return callOpenAI(message, context);
    };
    const attemptGemini = async () => {
      if (!GEMINI_API_KEY) return null;
      provider = 'gemini';
      return callGemini(message, context);
    };

    try {
      reply = tryGeminiFirst ? await attemptGemini() : await attemptOpenAI();
    } catch (e) {
      // fall through to alternate provider
    }
    if (!reply) {
      try {
        reply = tryGeminiFirst ? await attemptOpenAI() : await attemptGemini();
      } catch (e) {}
    }

    if (!reply) {
      return res.status(503).json({
        message: 'AI services are not available. Please configure API keys or try again later.'
      });
    }

    res.json({ provider, reply });
  } catch (err) {
    let detail = err && err.response && err.response.data ? err.response.data : err.message;
    console.error('Chatbot error:', detail);
    res.status(500).json({ error: 'Chatbot processing failed', detail: typeof detail === 'string' ? detail : undefined });
  }
});

module.exports = router;


