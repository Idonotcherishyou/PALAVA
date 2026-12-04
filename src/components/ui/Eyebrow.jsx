import './Eyebrow.css';

/** Small numbered section label, e.g. "02 — Launch corridor". */
export default function Eyebrow({ index, children }) {
  return (
    <p className="eyebrow mono">
      {index && <span className="eyebrow__index">{index}</span>}
      <span className="eyebrow__rule" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
