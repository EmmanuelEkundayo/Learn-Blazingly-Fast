import Anthropic from '@anthropic-ai/sdk';

// Shared by the Vercel function (api/hint.js) and the local Express server (server/index.js).
// The browser sends only exercise fields; the prompt and model are fixed here so the
// API key can't be used as a general-purpose proxy.

const MODEL = 'claude-opus-5-5';

let client;
function getClient() {
  client ??= new Anthropic({ timeout: 25_000, maxRetries: 1 });
  return client;
}

function clip(value, max) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

export function parseHintRequest(body) {
  const b = body || {};
  const hints = Array.isArray(b.previousHints) ? b.previousHints.slice(0, 8).map(h => clip(h, 400)) : [];
  const req = {
    conceptTitle: clip(b.conceptTitle, 120),
    prompt: clip(b.prompt, 1500),
    code: clip(b.code, 6000),
    previousHints: hints,
  };
  if (!req.prompt) return { error: 'prompt is required' };
  return { req };
}

export async function generateHint({ conceptTitle, prompt, code, previousHints }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    const err = new Error('AI hints are not configured (ANTHROPIC_API_KEY is missing)');
    err.status = 503;
    throw err;
  }

  const system =
    'You are a concise CS tutor helping a student with a coding exercise. ' +
    'Give ONE short hint (2-3 sentences) that guides them toward the solution without giving it away. ' +
    `Be specific to the concept: ${conceptTitle || 'the exercise topic'}.`;

  const user =
    `Exercise: ${prompt}\n\n` +
    `Student's current code:\n${code}\n\n` +
    (previousHints.length ? `Hints they have already seen:\n${previousHints.map((h, i) => `${i + 1}. ${h}`).join('\n')}\n\n` : '') +
    'Provide the next hint.';

  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    output_config: { effort: 'low' },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system,
    messages: [{ role: 'user', content: user }],
  });

  if (response.stop_reason === 'refusal') {
    const err = new Error('The hint request was declined');
    err.status = 422;
    throw err;
  }

  const text = response.content
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join('')
    .trim();
  if (!text) throw new Error('Empty hint response');
  return text;
}
