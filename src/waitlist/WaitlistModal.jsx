import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from '../components/ui/Button.jsx';
import { MEMBERSHIP_TIERS } from '../data/membership.js';
import './WaitlistModal.css';

const PLAN_OPTIONS = [
  ...MEMBERSHIP_TIERS.map(t => ({ id: t.id, label: t.name, note: t.price === 0 ? '$0' : `$${t.price.toFixed(2)}` })),
  { id: 'not-sure', label: 'Not sure', note: 'Decide later' },
];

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
