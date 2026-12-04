import './Marquee.css';

/** Slow ticker of brand words between hero and content. Decorative. */
export default function Marquee({ items }) {
  const row = items.map((t, i) => (
    <span key={i} className="marquee__item">{t}<i aria-hidden="true" /></span>
  ));
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">{row}{row}</div>
    </div>
  );
}
