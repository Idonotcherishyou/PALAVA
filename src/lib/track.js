/**
 * Counts a button click anonymously (see /api/event.js). Fire-and-forget:
 * never delays the page and silently ignores failures.
 */
export function track(name) {
  try {
    const body = JSON.stringify({ name });
    if (navigator.sendBeacon?.('/api/event', body)) return;
    fetch('/api/event', { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch {
    /* counting must never break the page */
  }
}
