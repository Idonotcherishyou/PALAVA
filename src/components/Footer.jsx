import Wordmark from './Wordmark.jsx';
import Button from './ui/Button.jsx';
import Reveal from './ui/Reveal.jsx';
import { useWaitlist } from '../waitlist/WaitlistContext.jsx';
import './Footer.css';

// Paths are absolute so the footer works on the Privacy and Terms pages too.
const COLUMNS = [
  { title: 'Product', links: [{ label: 'Send money', waitlist: true }, { label: 'Try Susu', href: '/susu' }] },
  { title: 'Company', links: [
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: 'mailto:palavasupport@gmail.com' },
  ] },
  { title: 'Legal', links: [
    { label: 'Privacy', href: '/privacy/' },
    { label: 'Terms', href: '/terms/' },
  ] },
];

export default function Footer() {
  const openWaitlist = useWaitlist();
  return (
    <footer className="footer">
      <div className="footer__aura" aria-hidden="true" />

      <div className="container">
        {/* Closing statement */}
        <div className="footer__cta">
          <Reveal as="h2" className="footer__statement">
            Send with <span className="serif">certainty.</span>
          </Reveal>
          <Reveal delay={120} className="footer__cta-side">
            <p className="dim">Join early access and be first to send when the US → Liberia corridor opens.</p>
            <Button size="lg" onClick={() => openWaitlist('not-sure', 'footer')}>Send money</Button>
          </Reveal>
        </div>

        <div className="footer__grid">
          <div className="footer__about" id="about">
            <p className="mono lime">About</p>
            <p className="dim">
              Palava is an early-stage prototype for sending money from the United States to Liberia.
              It isn’t live yet — we’re designing it in the open and building a waitlist for launch.
            </p>
            <p className="mono lime footer__about-sub">On the name</p>
            <p className="dim">
              Named for the palava hut — the West African gathering place where people meet, speak openly
              and settle matters fairly. That’s the standard we hold ourselves to.
            </p>
          </div>
          {COLUMNS.map(col => (
            <nav key={col.title} className="footer__col" aria-label={col.title}>
              <p className="mono dim">{col.title}</p>
              <ul>
                {col.links.map(l => (
                  <li key={l.label}>
                    {l.waitlist
                      ? <button type="button" className="footer__link" onClick={() => openWaitlist('not-sure', 'footer-link')}>{l.label}</button>
                      : <a className="footer__link" href={l.href}>{l.label}</a>}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer__mark" aria-hidden="true"><Wordmark size="xl" /></div>

        <div className="footer__legal mono">
          <p>© 2026 Palava</p>
          <p className="footer__disclaimer">
            Palava is a prototype and is not a licensed money transmitter. No money can be sent through this site.
          </p>
          <a className="footer__email" href="mailto:palavasupport@gmail.com">palavasupport@gmail.com</a>
        </div>
      </div>
    </footer>
  );
}
