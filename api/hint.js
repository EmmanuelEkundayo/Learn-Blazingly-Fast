import { parseHintRequest, generateHint } from './_lib/hint.js';

// Best-effort per-instance throttle; serverless instances don't share memory.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map();

function throttled(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (throttled(ip)) return res.status(429).json({ error: 'Too many hint requests, try again later' });

  const { req: hintReq, error } = parseHintRequest(req.body);
  if (error) return res.status(400).json({ error });

  try {
    const hint = await generateHint(hintReq);
    return res.status(200).json({ hint });
  } catch (err) {
    console.error('Hint generation failed:', err.message);
    return res.status(err.status === 503 || err.status === 422 ? err.status : 502).json({ error: 'Could not generate a hint' });
  }
}
