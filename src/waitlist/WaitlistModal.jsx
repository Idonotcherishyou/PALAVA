import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from '../components/ui/Button.jsx';
import { MEMBERSHIP_TIERS } from '../data/membership.js';
import { track } from '../lib/track.js';
import './WaitlistModal.css';

const PLAN_OPTIONS = [
  ...MEMBERSHIP_TIERS.map(t => ({ id: t.id, label: t.name, note: t.price === 0 ? '$0' : `$${t.price.toFixed(2)}` })),
  { id: 'not-sure', label: 'Not sure', note: 'Decide later' },
];

// Shared from the thank-you screen. Says plainly that Palava isn't live yet.
const shareUrl = () => `${window.location.origin}/`;
const shareMessage = () =>
  `I just joined the waitlist for Palava, a new way to send money home to Liberia. It's not live yet, but you can join the waitlist here: ${shareUrl()}`;

/**
 * Waitlist sign-up. Collects email (required), first name (optional) and plan
 * interest only. Posts to /api/waitlist (see /api/waitlist.js).
 */
export default function WaitlistModal({ plan, source, onClose }) {
  const id = useId();
  const panelRef = useRef(null);
  const emailRef = useRef(null);
  const [form, setForm] = useState({ email: '', firstName: '', plan, company: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    track('share-copy');
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt('Copy this link:', shareUrl());
    }
  };

  // Lock page scroll, focus the email field, restore focus on close
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = 'hidden';
    emailRef.current?.focus();
    return () => {
      document.body.style.overflow = '';
      previouslyFocused?.focus?.();
    };
  }, []);

  // Esc closes; Tab stays inside the dialog
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = panelRef.current.querySelectorAll('button, input, a[href]');
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
      setStatus('done');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  return createPortal(
    <div className="wl" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        className="wl__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
      >
        <div className="wl__glow" aria-hidden="true" />
        <button className="wl__close" onClick={onClose} aria-label="Close">
          <span /><span />
        </button>

        {status === 'done' ? (
          <div className="wl__done" role="status">
            <p className="mono lime">You’re on the list</p>
            <h2 id={`${id}-title`} className="wl__title">
              Thank you{form.firstName.trim() ? `, ${form.firstName.trim()}` : ''}<em className="lime">.</em>
            </h2>
            <p className="wl__text">
              We’ll email <strong>{form.email.trim()}</strong> when Palava launches on the
              US → Liberia corridor.
            </p>

            <div className="wl__share">
              <p className="mono dim">Know someone who sends money home?</p>
              <div className="wl__share-row">
                <a
                  className="wl__share-btn wl__share-btn--wa"
                  href={`https://wa.me/?text=${encodeURIComponent(shareMessage())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('share-whatsapp')}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
                    <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/>
                  </svg>
                  Share on WhatsApp
                </a>
                <button type="button" className="wl__share-btn" onClick={copyLink} aria-live="polite">
                  {copied ? 'Link copied ✓' : 'Copy link'}
                </button>
              </div>
            </div>

            <Button size="lg" onClick={onClose} arrow={false} className="wl__submit">Done</Button>
          </div>
        ) : (
          <form className="wl__form" onSubmit={submit} noValidate={false}>
            <p className="mono dim">Early access</p>
            <h2 id={`${id}-title`} className="wl__title">Join the waitlist<em className="lime">.</em></h2>
            <p className="wl__text">
              Palava isn’t live yet. Leave your email and we’ll let you know when transfers open.
            </p>

            <label className="wl__field">
              <span className="mono dim">Email <span className="lime" aria-hidden="true">*</span></span>
              <input
                ref={emailRef}
                type="email"
                name="email"
                required
                autoComplete="email"
                maxLength={254}
                value={form.email}
                onChange={set('email')}
                placeholder="you@example.com"
              />
            </label>

            <label className="wl__field">
              <span className="mono dim">First name <span className="wl__optional">(optional)</span></span>
              <input
                type="text"
                name="firstName"
                autoComplete="given-name"
                maxLength={60}
                value={form.firstName}
                onChange={set('firstName')}
              />
            </label>

            <fieldset className="wl__plans">
              <legend className="mono dim">Which plan interests you?</legend>
              <div className="wl__plan-grid">
                {PLAN_OPTIONS.map(p => (
                  <label key={p.id} className={`wl__plan ${form.plan === p.id ? 'is-active' : ''}`}>
                    <input type="radio" name="plan" value={p.id} checked={form.plan === p.id} onChange={set('plan')} />
                    <span className="wl__plan-label">{p.label}</span>
                    <span className="wl__plan-note mono">{p.note}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Honeypot for bots: hidden from people and screen readers */}
            <input
              className="wl__hp"
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.company}
              onChange={set('company')}
            />

            {status === 'error' && <p className="wl__error mono" role="alert">{error}</p>}

            <Button type="submit" size="lg" className="wl__submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Joining…' : 'Join the waitlist'}
            </Button>

            <p className="wl__fine">We’ll only email you about Palava’s launch. No spam.</p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
