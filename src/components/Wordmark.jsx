import './Wordmark.css';

/**
 * PALAVA wordmark. Expanded, heavy, tightly tracked; the final A carries a
 * small acid-lime block — the brand's single "signal" mark.
 */
export default function Wordmark({ size = 'md', className = '' }) {
  return (
    <span className={`wordmark wordmark--${size} ${className}`} aria-label="PALAVA">
      <span aria-hidden="true">PALAV</span>
      <span className="wordmark__last" aria-hidden="true">A<i className="wordmark__signal" /></span>
    </span>
  );
}
