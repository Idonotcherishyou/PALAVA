import { useState } from 'react';
import Eyebrow from './ui/Eyebrow.jsx';
import Reveal from './ui/Reveal.jsx';
import Button from './ui/Button.jsx';
import { MEMBERSHIP_TIERS } from '../data/membership.js';
import './Membership.css';

const formatPrice = p => (p === 0 ? '0' : p.toFixed(2));

/**
 * Membership tiers. Prototype only — the buttons show a notice,
 * nothing subscribes, bills or stores anything.
 */
export default function Membership() {
  const [picked, setPicked] = useState(null);

  return (
    <section className="section membership" id="membership" aria-labelledby="membership-title">
      <div className="membership__aura" aria-hidden="true" />

      <div className="container">
        <div className="membership__head">
          <Reveal><Eyebrow index="02">Membership</Eyebrow></Reveal>
          <Reveal as="h2" id="membership-title" className="membership__title" delay={80}>
            PALAVA <span className="membership__title-outline">Membership</span>
          </Reveal>
          <Reveal as="p" className="membership__intro" delay={160}>
            More ways to move. <span className="serif">More value in every transfer.</span>
          </Reveal>
        </div>

        <ul className="tiers">
          {MEMBERSHIP_TIERS.map((t, i) => (
            <Reveal
              as="li"
              key={t.id}
              delay={i * 100}
              className={`tier ${t.recommended ? 'tier--featured' : ''}`}
            >
              <div className="tier__top">
                <p className="tier__name">{t.name}</p>
                {t.recommended && <span className="tier__badge mono">Recommended</span>}
              </div>

              <p className="tier__price tabular">
                <span className="tier__currency">$</span>
                <span className="tier__amount">{formatPrice(t.price)}</span>
                <span className="tier__period mono">/ month</span>
              </p>

              <p className="tier__blurb">{t.blurb}</p>

              <ul className="tier__features">
                {t.features.map(f => <li key={f}>{f}</li>)}
              </ul>

              <Button
                className="tier__cta"
                variant={t.recommended ? 'primary' : 'ghost'}
                onClick={() => setPicked(t.id)}
                aria-describedby="membership-note"
              >{t.cta}</Button>

              {picked === t.id && (
                <p className="tier__notice mono" role="status">
                  Prototype only — no subscription has been created.
                </p>
              )}
            </Reveal>
          ))}
        </ul>

        <p id="membership-note" className="membership__note mono">
          Prototype pricing · Plans, prices and features are placeholders. No subscriptions or billing are active.
        </p>
      </div>
    </section>
  );
}
