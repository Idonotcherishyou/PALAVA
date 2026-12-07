// ---------------------------------------------------------------------------
// POST /api/survey — saves one anonymous survey response.
//
// Responses go into an Upstash Redis list called "survey:responses", one JSON
// entry per response, newest last. No name, email or IP address is stored —
// only where the person lives ("us" or "liberia"), their answers, an optional
// comment, and the time.
// The "location" answer picks the question list (US senders or Liberia
// receivers); only answer ids listed for that path in src/data/survey.js
// are accepted.
// ---------------------------------------------------------------------------

import { json, redis, redisConfig } from './_lib/redis.js';
import { LOCATION_QUESTION, SURVEY_PATHS, COMMENTS_MAX } from '../src/data/survey.js';

const RATE_LIMIT = 10; // responses per IP per hour
const devResponses = [];

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json(400, { error: 'Invalid request.' });
  }

  // Honeypot: real visitors never fill the hidden "company" field
  if (data.company) return json(200, { ok: true });

  // Where they live decides which questions apply
  const location = data.answers?.[LOCATION_QUESTION.id];
  const questions = LOCATION_QUESTION.options.some(o => o.id === location) ? SURVEY_PATHS[location] : null;
  if (!questions) return json(400, { error: 'Please tell us where you live.' });

  // Keep only known answers for that path; reject if a required one is unanswered
  const answers = {};
  for (const q of questions) {
    const allowed = new Set(q.options.map(o => o.id));
    const raw = data.answers?.[q.id];
    const value = q.type === 'multi'
      ? [...new Set(Array.isArray(raw) ? raw : [])].filter(v => allowed.has(v))
      : (allowed.has(raw) ? raw : '');
    if (q.required && (q.type === 'multi' ? value.length === 0 : !value)) {
      return json(400, { error: 'Please answer every question before sending.' });
    }
    answers[q.id] = value;
  }

  const response = {
    location,
    answers,
    comments: String(data.comments ?? '').trim().slice(0, COMMENTS_MAX),
    source: data.source === 'email' ? 'email' : 'direct',
    createdAt: new Date().toISOString(),
  };

  const cfg = redisConfig();
  if (!cfg) {
    if (process.env.VERCEL) return json(503, { error: 'The survey isn’t connected yet. Please try again later.' });
    devResponses.push(response);
    console.log(`[survey] dev only, kept in memory (${devResponses.length} total):`, JSON.stringify(response));
    return json(200, { ok: true });
  }

  try {
    // Basic abuse protection; the counter expires by itself after an hour
    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
    const rlKey = `survey:ratelimit:${ip}`;
    const [count] = await redis(cfg, [['INCR', rlKey]]);
    if (count === 1) await redis(cfg, [['EXPIRE', rlKey, '3600']]);
    if (count > RATE_LIMIT) return json(429, { error: 'Too many attempts. Please try again later.' });

    await redis(cfg, [['RPUSH', 'survey:responses', JSON.stringify(response)]]);
    return json(200, { ok: true });
  } catch (err) {
    console.error('[survey] save failed:', err);
    return json(500, { error: 'We couldn’t save your answers just now. Please try again.' });
  }
}
