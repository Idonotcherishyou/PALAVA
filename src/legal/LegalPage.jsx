import { Analytics } from '@vercel/analytics/react';
import Wordmark from '../components/Wordmark.jsx';
import Footer from '../components/Footer.jsx';
import Eyebrow from '../components/ui/Eyebrow.jsx';
import './LegalPage.css';

/**
 * Shared layout for the plain-language Privacy and Terms pages.
 * sections: [{ heading, body: [paragraph, ...] }]
 */
export default function LegalPage({ eyebrow, title, updated, intro, sections }) {
  return (
    <>
      <header className="legal-nav">
        <div className="container legal-nav__bar">
          <a href="/" className="legal-nav__brand" aria-label="Palava home"><Wordmark /></a>
          <a href="/" className="legal-nav__back mono">← Back to Palava</a>
        </div>
      </header>

      <main className="legal">
        <div className="legal__aura" aria-hidden="true" />
        <div className="container legal__inner">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="legal__title">{title}<em className="lime">.</em></h1>
          <p className="legal__updated mono">Last updated {updated}</p>
          <p className="legal__intro">{intro}</p>

          <div className="legal__sections">
            {sections.map(s => (
              <section key={s.heading} className="legal__section">
                <h2 className="legal__heading">{s.heading}</h2>
                <div className="legal__body">
                  {s.body.map((para, i) => <p key={i}>{para}</p>)}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
      <Analytics />
    </>
  );
}
