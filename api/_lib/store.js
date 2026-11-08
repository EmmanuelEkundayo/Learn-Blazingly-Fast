import fs from 'fs';
import path from 'path';

// Persistence for the serverless API. Vercel's filesystem is read-only, so production needs a
// Redis store: add the Upstash for Redis integration in the Vercel dashboard, which sets
// KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / _TOKEN) automatically.
// Without one, local runs fall back to JSON files under ./data.

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY_PREFIX = 'lbf:';

export class StorageUnavailableError extends Error {
  constructor() {
    super('Storage is not configured for this deployment');
    this.status = 503;
  }
}

async function redis(command) {
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(`Redis ${command[0]} failed: ${data.error || res.status}`);
  return data.result;
}

function filePath(name) {
  return path.join(process.cwd(), 'data', `${name}.json`);
}

export async function readList(name) {
  if (REDIS_URL && REDIS_TOKEN) {
    const raw = await redis(['GET', KEY_PREFIX + name]);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  }
  try {
    const list = JSON.parse(fs.readFileSync(filePath(name), 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function writeList(name, list) {
  if (REDIS_URL && REDIS_TOKEN) {
    await redis(['SET', KEY_PREFIX + name, JSON.stringify(list)]);
    return;
  }
  // On Vercel the file write would silently vanish; report it instead of pretending to save
  if (process.env.VERCEL) throw new StorageUnavailableError();
  fs.mkdirSync(path.dirname(filePath(name)), { recursive: true });
  fs.writeFileSync(filePath(name), JSON.stringify(list, null, 2));
}
