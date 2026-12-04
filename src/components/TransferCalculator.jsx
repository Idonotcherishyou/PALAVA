import { useId, useMemo, useState } from 'react';
import Button from './ui/Button.jsx';
import { useTweenedNumber } from '../hooks/useTweenedNumber.js';
import {
  SEND_CURRENCY, RECEIVE_CURRENCIES, DELIVERY_METHODS, LIMITS, DEFAULT_AMOUNT,
} from '../data/corridor.js';
import './TransferCalculator.css';

const money = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Transfer quote preview. Pure maths on illustrative numbers from
 * data/corridor.js — no network calls, nothing is sent anywhere.
 */
export default function TransferCalculator() {
  const id = useId();
  const [raw, setRaw] = useState(String(DEFAULT_AMOUNT));
  const [currencyCode, setCurrencyCode] = useState('LRD');
  const [methodId, setMethodId] = useState('mobile');
  const [notice, setNotice] = useState(false);

  const currency = RECEIVE_CURRENCIES.find(c => c.code === currencyCode);
  const method = DELIVERY_METHODS.find(m => m.id === methodId);

  const amount = parseFloat(raw.replace(/,/g, '')) || 0;
  const error =
    amount && amount < LIMITS.min ? `Minimum send is $${LIMITS.min}` :
    amount > LIMITS.max ? `Preview limit is $${LIMITS.max.toLocaleString()}` : '';

  const quote = useMemo(() => {
    const valid = !error && amount > 0;
    return {
      receive: valid ? amount * currency.rate : 0,
      fee: valid ? method.fee : 0,
      total: valid ? amount + method.fee : 0,
    };
  }, [amount, error, currency, method]);

  const receiveTween = useTweenedNumber(quote.receive);

  const onAmount = e => {
    // digits and one decimal point, max 2 decimals
    const v = e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/(\.\d{2}).+/, '$1');
    setRaw(v);
    setNotice(false);
  };

  return (
    <div className="calc" id="send">
      <div className="calc__glow" aria-hidden="true" />

      <header className="calc__head mono">
        <span><span className="calc__pulse" aria-hidden="true" />Transfer preview</span>
        <span className="dim">US → LR</span>
      </header>

      {/* You send */}
      <div className="calc__field">
        <label htmlFor={`${id}-send`} className="mono dim">You send</label>
        <div className="calc__row">
          <span className="calc__symbol" aria-hidden="true">$</span>
          <input
            id={`${id}-send`}
            className="calc__input tabular"
            inputMode="decimal"
            autoComplete="off"
            value={raw}
            onChange={onAmount}
            aria-invalid={!!error}
            aria-describedby={`${id}-err`}
          />
          <span className="calc__code">{SEND_CURRENCY.code}</span>
        </div>
        <p id={`${id}-err`} className="calc__error mono" role="status">{error}</p>
      </div>

      {/* Rate rail */}
      <div className="calc__rail mono">
        <span>1 USD = <strong className="tabular">{currency.rate.toFixed(2)}</strong> {currency.code}</span>
        <span className="calc__tag">Illustrative</span>
      </div>

      {/* They receive */}
      <div className="calc__field calc__field--receive">
        <div className="calc__label-row">
          <span className="mono dim" id={`${id}-recv`}>They receive</span>
          <div className="seg" role="radiogroup" aria-label="Receive currency">
            {RECEIVE_CURRENCIES.map(c => (
              <button
                key={c.code}
                role="radio"
                aria-checked={c.code === currencyCode}
                className="seg__opt mono"
                onClick={() => setCurrencyCode(c.code)}
              >{c.code}</button>
            ))}
          </div>
        </div>
        <p className="calc__receive tabular" aria-labelledby={`${id}-recv`} aria-live="polite">
          <span className="calc__receive-num">{money(receiveTween)}</span>
          <span className="calc__receive-code">{currency.code}</span>
        </p>
      </div>

      {/* Delivery */}
      <fieldset className="calc__methods">
        <legend className="mono dim">Delivery</legend>
        <div className="calc__method-grid">
          {DELIVERY_METHODS.map(m => (
            <label key={m.id} className={`method ${m.id === methodId ? 'is-active' : ''}`}>
              <input type="radio" name={`${id}-method`} value={m.id} checked={m.id === methodId} onChange={() => setMethodId(m.id)} />
              <span className="method__label">{m.label}</span>
              <span className="method__eta mono">{m.eta}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Breakdown */}
      <dl className="calc__breakdown">
        <div><dt>Transfer fee</dt><dd className="tabular">${money(quote.fee)}</dd></div>
        <div><dt>Exchange rate margin</dt><dd>Included in rate shown</dd></div>
        <div className="calc__total"><dt>Total to pay</dt><dd className="tabular">${money(quote.total)}</dd></div>
      </dl>

      <Button
        className="calc__cta"
        size="lg"
        disabled={!!error || !amount}
        onClick={() => setNotice(true)}
      >Continue</Button>

      <p className="calc__foot" role="status">
        {notice
          ? <span className="lime">Transfers aren’t live yet. This is a design preview — nothing has been sent.</span>
          : 'Rates, fees and timings are illustrative and are not live quotes.'}
      </p>
      <p className="calc__promise">
        Palava will always show the full cost, including any margin built into the exchange rate, before you confirm.
      </p>
    </div>
  );
}
