import './Button.css';

/**
 * The one button used across the site.
 *  variant: 'primary' (acid lime — the main action) | 'ghost' (outlined) | 'text'
 *  Renders an <a> when given href, otherwise a <button>.
 */
export default function Button({ variant = 'primary', size = 'md', href, arrow = true, className = '', children, ...rest }) {
  const cls = `btn btn--${variant} btn--${size} ${className}`;
  const content = (
    <>
      <span className="btn__label">{children}</span>
      {arrow && (
        <span className="btn__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14"><path d="M3 13 13 3M5 3h8v8" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
        </span>
      )}
    </>
  );
  return href
    ? <a href={href} className={cls} {...rest}>{content}</a>
    : <button type="button" className={cls} {...rest}>{content}</button>;
}
