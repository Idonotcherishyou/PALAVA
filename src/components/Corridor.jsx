import Eyebrow from './ui/Eyebrow.jsx';
import Reveal from './ui/Reveal.jsx';
import { useInView } from '../hooks/useInView.js';
import { FUTURE_CORRIDORS, DELIVERY_METHODS } from '../data/corridor.js';
import './Corridor.css';

const ARC = 'M150 300 C 360 40, 700 40, 860 330';

export default function Corridor() {
  const [mapRef, mapIn] = useInView({ threshold: 0.35 });

  return (
    <section className="section corridor" id="corridor">
      <div className="corridor__aura" aria-hidden="true" />

      <div className="container">
        <div className="corridor__head">
          <Reveal><Eyebrow index="03">Launch corridor</Eyebrow></Reveal>
          <Reveal as="h2" className="corridor__title" delay={80}>
            <span>US</span>
            <span className="corridor__arrow" aria-label="to">
              <svg viewBox="0 0 120 40" aria-hidden="true"><path d="M0 20h112M96 4l16 16-16 16" fill="none" stroke="currentColor" strokeWidth="3" /></svg>
            </span>
            <span>LR</span>
          </Reveal>
          <Reveal as="p" className="corridor__intro" delay={160}>
            We begin where the bond is deepest. Liberians in America have sent support home for generations —
            <span className="serif"> PALAVA is built for that line first,</span> and built to do it properly.
          </Reveal>
        </div>

        {/* Route visual */}
        <div ref={mapRef} className={`route ${mapIn ? 'is-in' : ''}`}>
          <svg className="route__svg" viewBox="0 0 1000 420" role="img" aria-label="Route from the United States to Liberia">
            <defs>
              <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.12)" />
              </pattern>
              <linearGradient id="arc" x1="0" x2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
                <stop offset="0.6" stopColor="#8b2bff" />
                <stop offset="1" stopColor="#c8ff00" />
              </linearGradient>
              <radialGradient id="halo"><stop offset="0" stopColor="#c8ff00" stopOpacity="0.5" /><stop offset="1" stopColor="#c8ff00" stopOpacity="0" /></radialGradient>
            </defs>
            <rect width="1000" height="420" fill="url(#dots)" />
            <path d={ARC} className="route__ghost" />
            <path d={ARC} className="route__arc" pathLength="1" stroke="url(#arc)" />
            {mapIn && (
              <circle r="5" fill="#c8ff00" className="route__packet">
                <animateMotion dur="3.6s" begin="1.6s" repeatCount="indefinite" path={ARC} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.65 0 0.35 1" />
              </circle>
            )}
            <g className="route__node">
              <circle cx="150" cy="300" r="7" fill="#fff" />
              <circle cx="150" cy="300" r="18" fill="none" stroke="rgba(255,255,255,0.3)" />
            </g>
            <g className="route__node route__node--dest">
              <circle cx="860" cy="330" r="40" fill="url(#halo)" />
              <circle cx="860" cy="330" r="7" fill="#c8ff00" />
            </g>
          </svg>

          <div className="route__label route__label--from">
            <p className="mono dim">Origin · USD</p>
            <p className="route__place">United States</p>
          </div>
          <div className="route__label route__label--to">
            <p className="mono lime">Destination · LRD / USD</p>
            <p className="route__place">Liberia</p>
          </div>
        </div>

        {/* Facts */}
        <div className="corridor__facts">
          <Reveal className="fact">
            <p className="mono dim">Receive in</p>
            <p className="fact__big">LRD <span className="dim">/</span> USD</p>
            <p className="fact__text">Recipients choose Liberian dollars or US dollars — whichever serves them best.</p>
          </Reveal>
          <Reveal className="fact" delay={100}>
            <p className="mono dim">Delivered by</p>
            <ul className="fact__list">
              {DELIVERY_METHODS.map(m => <li key={m.id}>{m.label}</li>)}
            </ul>
          </Reveal>
          <Reveal className="fact" delay={200}>
            <p className="mono dim">Next across West Africa</p>
            <ul className="fact__chips">
              {FUTURE_CORRIDORS.map(c => <li key={c}>{c}</li>)}
            </ul>
            <p className="fact__text mono dim">Under consideration — not yet available</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
