import Wordmark from './Wordmark.jsx';
import Button from './ui/Button.jsx';
import Reveal from './ui/Reveal.jsx';
import { useWaitlist } from '../waitlist/WaitlistContext.jsx';
import './Footer.css';

const COLUMNS = [
  { title: 'Product', links: ['Send money', 'Rates', 'Track a transfer', 'Help centre'] },
  { title: 'Company', links: ['About', 'Careers', 'Press', 'Contact'] },
  { title: 'Legal', links: ['Privacy', 'Terms', 'Licensing', 'Complaints'] },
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
          <div className="footer__about">
            <p className="mono lime">On the name</p>
            <p className="dim">
              Named for the palava hut — the West African gathering place where people meet, speak openly
              and settle matters fairly. That’s the standard we hold ourselves to.
            </p>
          </div>
          {COLUMNS.map(col => (
            <nav key={col.title} className="footer__col" aria-label={col.title}>
              <p className="mono dim">{col.title}</p>
              <ul>{col.links.map(l => <li key={l}><a href="#top">{l}</a></li>)}</ul>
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
