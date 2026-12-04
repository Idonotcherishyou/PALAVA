// ---------------------------------------------------------------------------
// POST /api/waitlist — stores a waitlist sign-up.
//
// Runs as a Vercel Function. Sign-ups are saved in Upstash Redis (free tier),
// in one hash called "waitlist", keyed by email (signing up twice just updates
// the entry). Only email, optional first name and plan interest are stored.
// No financial or identity information is accepted.
//
// Needs two environment variables, which Vercel adds automatically when you
// connect Upstash Redis to the project:
//   KV_REST_API_URL   + KV_REST_API_TOKEN          (Vercel Marketplace names)
//   or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (Upstash's own names)
//
// Running locally with `npm run dev` and no variables set, sign-ups are kept
// in memory only (lost on restart) so the form can be tested.
// ---------------------------------------------------------------------------

const PLANS = ['standard', 'plus', 'premium', 'not-sure'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_LIMIT = 20; // sign-ups per IP per hour

const devMemory = new Map();

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function redis(cfg, commands) {
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Upstash responded ${res.status}`);
  const out = await res.json();
  const failed = out.find(r => r.error);
  if (failed) throw new Error(`Upstash error: ${failed.error}`);
  return out.map(r => r.result);
}

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json(400, { error: 'Invalid request.' });
  }

  // Honeypot: real visitors never fill the hidden "company" field
  if (data.company) return json(200, { ok: true });

  const email = String(data.email ?? '').trim().toLowerCase();
  const firstName = String(data.firstName ?? '').trim().slice(0, 60);
  const plan = PLANS.includes(data.plan) ? data.plan : 'not-sure';
  const source = String(data.source ?? '').slice(0, 40);

  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return json(400, { error: 'Please enter a valid email address.' });
  }

  const entry = { email, firstName, plan, source, createdAt: new Date().toISOString() };
  const cfg = redisConfig();

  if (!cfg) {
    if (process.env.VERCEL) return json(503, { error: 'The waitlist isn’t connected yet. Please try again later.' });
    devMemory.set(email, entry);
    console.log(`[waitlist] dev only, kept in memory (${devMemory.size} total):`, entry);
    return json(200, { ok: true });
  }

  try {
    // Basic abuse protection: cap sign-ups per IP per hour (key expires itself)
    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
    const rlKey = `waitlist:ratelimit:${ip}`;
    const [count] = await redis(cfg, [['INCR', rlKey]]);
    if (count === 1) await redis(cfg, [['EXPIRE', rlKey, '3600']]);
    if (count > RATE_LIMIT) return json(429, { error: 'Too many attempts. Please try again later.' });

    await redis(cfg, [['HSET', 'waitlist', email, JSON.stringify(entry)]]);
    return json(200, { ok: true });
  } catch (err) {
    console.error('[waitlist] save failed:', err);
    return json(500, { error: 'We couldn’t save that just now. Please try again.' });
  }
}
