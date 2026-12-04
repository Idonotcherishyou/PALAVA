import { useEffect, useState } from 'react';
import Wordmark from './Wordmark.jsx';
import Button from './ui/Button.jsx';
import { useWaitlist } from '../waitlist/WaitlistContext.jsx';
import './Nav.css';

const LINKS = [
  { label: 'Send', href: '#send' },
  { label: 'Membership', href: '#membership' },
  { label: 'Corridor', href: '#corridor' },
  { label: 'Principles', href: '#principles' },
  { label: 'Try Susu', href: '/susu', highlight: true }, // demo page
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const openWaitlist = useWaitlist();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock page scroll and allow Esc while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = e => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="container nav__bar">
        <a href="#top" className="nav__brand" onClick={close}><Wordmark /></a>

        <nav className="nav__links" aria-label="Primary">
          {LINKS.map(l => <a key={l.href} href={l.href} className={`nav__link ${l.highlight ? 'nav__link--new' : ''}`}>{l.label}</a>)}
        </nav>

        <div className="nav__actions">
          <button type="button" className="nav__link nav__signin" onClick={() => openWaitlist('not-sure', 'nav-signin')}>Sign in</button>
          <Button size="sm" className="nav__cta" onClick={() => openWaitlist('not-sure', 'nav')}>Send money</Button>
          <button
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(o => !o)}
          >
            <span /><span />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="nav__sheet" hidden={!open}>
        <div className="container nav__sheet-inner">
          <p className="mono dim">Menu</p>
          <ul>
            {LINKS.map((l, i) => (
              <li key={l.href} style={{ '--i': i }}>
                <a href={l.href} onClick={close}>
                  <span className="mono lime">0{i + 1}</span>{l.label}
                </a>
              </li>
            ))}
            {/* Accounts don't exist yet, so "Sign in" opens the waitlist */}
            <li style={{ '--i': LINKS.length }}>
              <button type="button" onClick={() => { close(); openWaitlist('not-sure', 'mobile-signin'); }}>
                <span className="mono lime">0{LINKS.length + 1}</span>Sign in
              </button>
            </li>
          </ul>
          <Button size="lg" onClick={() => { close(); openWaitlist('not-sure', 'mobile-menu'); }}>Send money</Button>
        </div>
      </div>
    </header>
  );
}
