/* global process */
const ALLOWED_ORIGINS = new Set([
  'https://devlikhith.vercel.app',
  'https://www.devlikhith.vercel.app',
]);

const GEMINI_KEY_NAMES = ['GEMINI_API_KEY', 'GEMINI_API_KEY_1'];
const TTS_MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
const VOICE_BY_LANG = {
  English: { voice: 'Kore', style: 'Read this aloud in a warm, natural, friendly Indian English voice:' },
  Telugu: { voice: 'Kore', style: 'Read this aloud in a clear, warm, natural Telugu voice:' },
  Hindi: { voice: 'Kore', style: 'Read this aloud in a clear, warm, natural Hindi voice:' },
};

const MAX_TTS_CHARS = 420;
const IP_MINUTE_LIMIT = 8;
const IP_DAY_LIMIT = 30;
const GLOBAL_MINUTE_LIMIT = 30;
const ONE_MINUTE_MS = 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const ipBuckets = new Map();
let globalMinuteHits = [];

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

function pruneTimestamps(list, cutoff) {
  let idx = 0;
  while (idx < list.length && list[idx] < cutoff) idx++;
  return idx > 0 ? list.slice(idx) : list;
}

function checkRateLimit(ip) {
  const now = Date.now();
  globalMinuteHits = pruneTimestamps(globalMinuteHits, now - ONE_MINUTE_MS);
  if (globalMinuteHits.length >= GLOBAL_MINUTE_LIMIT) {
    return { allowed: false, retryAfter: 30 };
  }
  let bucket = ipBuckets.get(ip);
  if (!bucket) {
    bucket = { min: [], day: [] };
    ipBuckets.set(ip, bucket);
  }
  bucket.min = pruneTimestamps(bucket.min, now - ONE_MINUTE_MS);
  bucket.day = pruneTimestamps(bucket.day, now - ONE_DAY_MS);

  if (bucket.min.length >= IP_MINUTE_LIMIT) {
    return { allowed: false, retryAfter: Math.max(5, Math.ceil((bucket.min[0] + ONE_MINUTE_MS - now) / 1000)) };
  }
  if (bucket.day.length >= IP_DAY_LIMIT) {
    return { allowed: false, retryAfter: 3600 };
  }
  bucket.min.push(now);
  bucket.day.push(now);
  globalMinuteHits.push(now);
  return { allowed: true };
}

function cleanSpeechText(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[•▹*`_#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TTS_CHARS);
}

async function fetchGeminiTts(text, language, apiKey, model) {
  const cfg = VOICE_BY_LANG[language] || VOICE_BY_LANG.English;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        redirect: 'error',
        signal: controller.signal,
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${cfg.style}\n${text}` }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: cfg.voice },
              },
            },
          },
        }),
      }
    );
    if (!res.ok) {
      const err = new Error('TTS request failed');
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) throw new Error('Empty TTS audio');
    return {
      audio: inline.data,
      mimeType: inline.mimeType || 'audio/wav',
    };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (!isAllowedOrigin(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const text = cleanSpeechText(body?.text);
  if (!text) return res.status(400).json({ error: 'Text is required' });

  const language = ['English', 'Telugu', 'Hindi'].includes(body?.language)
    ? body.language
    : 'English';

  const limit = checkRateLimit(getClientIp(req));
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfter));
    return res.status(429).json({ error: 'Voice rate limit reached', fallback: true });
  }

  const keys = [...new Set(GEMINI_KEY_NAMES.map((n) => process.env[n]?.trim()).filter(Boolean))];
  for (const model of TTS_MODELS) {
    for (const key of keys) {
      try {
        const result = await fetchGeminiTts(text, language, key, model);
        return res.status(200).json({ ...result, model, provider: 'gemini' });
      } catch (err) {
        console.warn('[tts]', model, err?.status || 'unavailable');
        if (err?.name === 'AbortError') break;
      }
    }
  }

  return res.status(503).json({ error: 'Neural voice temporarily unavailable', fallback: true });
}
