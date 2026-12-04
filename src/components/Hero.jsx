import Button from './ui/Button.jsx';
import TransferCalculator from './TransferCalculator.jsx';
import { useWaitlist } from '../waitlist/WaitlistContext.jsx';
import './Hero.css';

export default function Hero() {
  const openWaitlist = useWaitlist();
  return (
    <section className="hero" id="top">
      <div className="hero__aura" aria-hidden="true">
        <span className="hero__orb hero__orb--a" />
        <span className="hero__orb hero__orb--b" />
      </div>
      <div className="hero__grid container" aria-hidden="true"><i /><i /><i /><i /></div>

      <div className="container hero__inner">
        <div className="hero__meta mono">
          <span><span className="lime">Prototype</span> · Not yet live</span>
          <span className="hero__coords dim">40.71° N &nbsp;→&nbsp; 6.30° N</span>
        </div>

        {/* Official brand tagline */}
        <h1 className="hero__title" aria-label="The art of moving money.">
          <span className="hero__line" aria-hidden="true"><span>The Art</span></span>
          <span className="hero__line hero__line--indent" aria-hidden="true">
            <span><em className="hero__of">of</em><span className="hero__outline">Moving</span></span>
          </span>
          <span className="hero__line" aria-hidden="true"><span>Money<em className="hero__dot">.</em></span></span>
        </h1>

        <div className="hero__lower">
          <div className="hero__copy">
            <p className="hero__lede">A more thoughtful way to send money home.</p>
            <p className="hero__mission">
              International transfers with one honest rate, one visible fee and delivery to the
              people who matter — launching from the United States to Liberia.
            </p>
            <div className="hero__actions">
              <Button size="lg" onClick={() => openWaitlist('not-sure', 'hero')}>Send money</Button>
              <Button href="#corridor" variant="text">See the corridor</Button>
            </div>
            <ul className="hero__stats">
              <li><strong>01</strong><span className="mono dim">Corridor at launch</span></li>
              <li><strong>03</strong><span className="mono dim">Ways to receive</span></li>
              <li><strong>02</strong><span className="mono dim">Payout currencies</span></li>
            </ul>
          </div>

          <div className="hero__calc">
            <TransferCalculator />
          </div>
        </div>
      </div>
    </section>
  );
}
