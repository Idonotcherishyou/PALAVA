// ---------------------------------------------------------------------------
// /api/unsubscribe?email=…&token=… — the link at the bottom of Palava emails.
//
// GET  shows a confirmation page with one button. (Unsubscribing on GET alone
//      would let email security scanners, which open every link, unsubscribe
//      people by accident.)
// POST removes the person from the waitlist entirely, so they get no more
//      emails. Gmail's and Apple Mail's built-in "Unsubscribe" button also
//      POSTs here (the List-Unsubscribe-Post header on the email).
// The token is a signature of the email address, checked before anything happens.
// ---------------------------------------------------------------------------

import { redis, redisConfig } from './_lib/redis.js';
import { isValidUnsubscribe } from './_lib/welcome.js';

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function page(status, title, bodyHtml) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} — Palava</title>
<style>
  *{box-sizing:border-box;margin:0}
  body{min-height:100vh;display:grid;place-items:center;padding:24px;background:#080808;color:#fff;font-family:Helvetica,Arial,sans-serif}
  main{max-width:440px;width:100%;padding:40px 32px;background:#111;border:1px solid #2a2a2a;border-radius:12px}
  .brand{font-weight:800;letter-spacing:.04em;font-size:20px;margin-bottom:28px}
  .brand i{display:inline-block;width:6px;height:6px;background:#C8FF00;margin-left:2px}
  h1{font-size:24px;line-height:1.25;margin-bottom:14px}
  p{color:#c8c8c8;line-height:1.6;margin-bottom:14px}
  strong{color:#fff;word-break:break-all}
  button{width:100%;margin-top:12px;padding:15px;border:0;border-radius:8px;background:#C8FF00;color:#000;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
  a{color:#C8FF00}
</style></head>
<body><main><div class="brand">PALAVA<i></i></div>${bodyHtml}</main></body></html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

const contact = '<a href="mailto:palavasupport@gmail.com">palavasupport@gmail.com</a>';

const invalid = () => page(400, 'Link not valid',
  `<h1>This link isn’t valid</h1>
   <p>It may have been copied incompletely. To be removed from the Palava waitlist, email ${contact} and we’ll do it for you.</p>`);

function readParams(request) {
  const url = new URL(request.url);
  return {
    email: (url.searchParams.get('email') || '').trim().toLowerCase(),
    token: url.searchParams.get('token') || '',
  };
}

export async function GET(request) {
  const { email, token } = readParams(request);
  if (!isValidUnsubscribe(email, token)) return invalid();

  const action = `/api/unsubscribe?${new URLSearchParams({ email, token })}`;
  return page(200, 'Unsubscribe',
    `<h1>Unsubscribe from Palava?</h1>
     <p>This removes <strong>${escapeHtml(email)}</strong> from the Palava waitlist. You won’t receive any more emails from us.</p>
     <form method="post" action="${escapeHtml(action)}"><button type="submit">Unsubscribe</button></form>`);
}

export async function POST(request) {
  const { email, token } = readParams(request);
  if (!isValidUnsubscribe(email, token)) return invalid();

  const cfg = redisConfig();
  try {
    if (cfg) await redis(cfg, [['HDEL', 'waitlist', email]]);
    else console.log(`[unsubscribe] dev only, no database connected`);
  } catch (err) {
    console.error('[unsubscribe] failed:', err);
    return page(500, 'Something went wrong',
      `<h1>Something went wrong</h1>
       <p>We couldn’t remove you just now. Please try again, or email ${contact} and we’ll do it for you.</p>`);
  }

  return page(200, 'Unsubscribed',
    `<h1>You’re unsubscribed</h1>
     <p><strong>${escapeHtml(email)}</strong> has been removed from the Palava waitlist. You won’t receive any more emails from us.</p>
     <p>Changed your mind? You can join again any time at <a href="/">Palava</a>.</p>`);
}
