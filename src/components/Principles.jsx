import Eyebrow from './ui/Eyebrow.jsx';
import Reveal from './ui/Reveal.jsx';
import './Principles.css';

const PRINCIPLES = [
  {
    n: '01',
    title: 'Transparency',
    text: 'The rate, the fee and the exact amount your family receives — shown before you commit. Any margin in the exchange rate is shown clearly, never hidden.',
    points: ['Fee shown up front', 'Recipient amount locked in the quote', 'Plain-language receipts'],
  },
  {
    n: '02',
    title: 'Convenience',
    text: 'Send from your phone in a few taps. They receive by mobile money, bank deposit or cash pickup — in the currency they choose.',
    points: ['Saved recipients', 'Three ways to receive', 'Live status on every transfer'],
  },
  {
    n: '03',
    title: 'Security',
    text: 'Palava is being designed from day one around the protections people should expect when trusting someone with their money.',
    points: ['Planned: Encryption in transit and at rest', 'Planned: Multi-factor sign-in', 'Planned: Monitoring for unusual activity'],
  },
];

export default function Principles() {
  return (
    <section className="section principles" id="principles">
      <div className="container">
        <div className="principles__head">
          <Reveal><Eyebrow index="04">Principles</Eyebrow></Reveal>
          <Reveal as="h2" className="principles__title" delay={80}>
            Built on <span className="serif">three</span> promises.
          </Reveal>
        </div>

        <ol className="principles__list">
          {PRINCIPLES.map((p, i) => (
            <Reveal as="li" key={p.n} className="principle" delay={i * 80}>
              <span className="principle__n" aria-hidden="true">{p.n}</span>
              <h3 className="principle__title">{p.title}</h3>
              <p className="principle__text">{p.text}</p>
              <ul className="principle__points mono">
                {p.points.map(pt => <li key={pt}>{pt}</li>)}
              </ul>
            </Reveal>
          ))}
        </ol>

        <p className="principles__note mono">
          Prototype · Palava is not yet live. Features described on this page are planned and not yet available.
        </p>
      </div>
    </section>
  );
}
