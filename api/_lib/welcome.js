// ---------------------------------------------------------------------------
// Welcome email for new waitlist sign-ups, sent with Resend (resend.com).
//
// Environment variables (set in Vercel → Settings → Environment Variables):
//   RESEND_API_KEY  required — without it, no email is sent (sign-ups still work)
//   FROM_EMAIL      sender, e.g. "Palava <hello@yourdomain.com>". Until your
//                   domain is verified in Resend, leave it unset to use
//                   onboarding@resend.dev (which only delivers to your own
//                   Resend account's email address).
//   SURVEY_URL      optional; the survey button links to Palava's own
//                   /survey/ page unless this points somewhere else
//   SITE_URL        optional; otherwise Vercel's production domain is used
// ---------------------------------------------------------------------------

import { createHmac, timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';
import { WELCOME_HTML, WELCOME_SUBJECT } from './welcome-template.js';

const TEST_SENDER = 'Palava <onboarding@resend.dev>';
const SEND_TIMEOUT_MS = 8000;

export function siteUrl() {
  const url = process.env.SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || 'https://palava-zeta.vercel.app';
  return url.replace(/\/$/, '');
}

// --- Unsubscribe links -----------------------------------------------------
// Each link carries a signature made from the email address and a server
// secret, so nobody can unsubscribe someone else by guessing the link.
// Uses UNSUBSCRIBE_SECRET if set, otherwise the (already secret) Redis token.

function secret() {
  return process.env.UNSUBSCRIBE_SECRET
    || process.env.KV_REST_API_TOKEN
    || process.env.UPSTASH_REDIS_REST_TOKEN
    || (process.env.VERCEL ? null : 'local-dev-only');
}

export function unsubscribeToken(email) {
  const key = secret();
  if (!key) throw new Error('No secret available to sign unsubscribe links');
  return createHmac('sha256', key).update(email.toLowerCase()).digest('base64url');
}

export function isValidUnsubscribe(email, token) {
  if (!email || !token) return false;
  try {
    const expected = Buffer.from(unsubscribeToken(email));
    const given = Buffer.from(String(token));
    return expected.length === given.length && timingSafeEqual(expected, given);
  } catch {
    return false;
  }
}

export function unsubscribeUrl(email) {
  const q = new URLSearchParams({ email, token: unsubscribeToken(email) });
  return `${siteUrl()}/api/unsubscribe?${q}`;
}

// --- Sending ---------------------------------------------------------------

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export function renderWelcome({ email, firstName }) {
  const values = {
    first_name: firstName?.trim() || 'there',
    // Palava's own survey page unless SURVEY_URL points somewhere else
    survey_link: process.env.SURVEY_URL || `${siteUrl()}/survey/?from=email`,
    unsubscribe_link: unsubscribeUrl(email),
    logo_url: `${siteUrl()}/palava-email-logo.png`,
  };
  // Everything is escaped: the first name is typed by the visitor
  return WELCOME_HTML.replace(/\{\{(\w+)\}\}/g, (m, key) => (key in values ? escapeHtml(values[key]) : m));
}

/**
 * Sends the welcome email. Throws on failure — the caller logs it and
 * carries on, so a failed email never blocks a sign-up.
 */
export async function sendWelcomeEmail({ email, firstName }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log('[welcome] RESEND_API_KEY not set, skipping welcome email');
    return;
  }

  const resend = new Resend(apiKey);
  const unsubscribe = unsubscribeUrl(email);

  const send = resend.emails.send({
    from: process.env.FROM_EMAIL || TEST_SENDER,
    to: email,
    replyTo: 'palavasupport@gmail.com',
    subject: WELCOME_SUBJECT,
    html: renderWelcome({ email, firstName }),
    headers: {
      // Shows Gmail/Apple Mail's built-in "Unsubscribe" button
      'List-Unsubscribe': `<${unsubscribe}>, <mailto:palavasupport@gmail.com?subject=Unsubscribe>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  });
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Resend took longer than ${SEND_TIMEOUT_MS / 1000}s`)), SEND_TIMEOUT_MS)
  );

  const { data, error } = await Promise.race([send, timeout]);
  if (error) throw new Error(`Resend: ${error.name || 'error'}: ${error.message}`);
  console.log(`[welcome] sent (Resend id ${data?.id})`);
}
