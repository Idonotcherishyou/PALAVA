// ---------------------------------------------------------------------------
// POST /api/event — counts button clicks, anonymously.
//
// Vercel's free Web Analytics shows page views but not button clicks, so this
// keeps simple running totals in Upstash: one hash called "stats:clicks",
// e.g. { "membership-plus": 41, "share-whatsapp": 12 }.
// Nothing about the visitor is stored — no IP, no email, no cookie — just +1.
// Only the event names listed below are accepted.
// ---------------------------------------------------------------------------

import { json, redis, redisConfig } from './_lib/redis.js';

const EVENTS = new Set([
  // Buttons that open the waitlist
  'hero', 'nav', 'nav-signin', 'mobile-menu', 'mobile-signin', 'calculator',
  'membership-standard', 'membership-plus', 'membership-premium',
  'footer', 'footer-link', 'susu',
  // Sharing from the thank-you screen
  'share-whatsapp', 'share-copy',
]);

const devCounts = new Map();

export async function POST(request) {
  let name;
  try {
    // Sent with navigator.sendBeacon, which posts plain text
    name = JSON.parse(await request.text()).name;
  } catch {
    return json(400, { error: 'Invalid request.' });
  }
  if (!EVENTS.has(name)) return json(400, { error: 'Unknown event.' });

  const cfg = redisConfig();
  if (!cfg) {
    if (process.env.VERCEL) return json(503, { error: 'Not connected.' });
    devCounts.set(name, (devCounts.get(name) || 0) + 1);
    console.log('[event] dev only, in memory:', Object.fromEntries(devCounts));
    return json(200, { ok: true });
  }

  try {
    await redis(cfg, [['HINCRBY', 'stats:clicks', name, '1']]);
    return json(200, { ok: true });
  } catch (err) {
    console.error('[event] count failed:', err);
    return json(500, { error: 'Could not count.' });
  }
}
