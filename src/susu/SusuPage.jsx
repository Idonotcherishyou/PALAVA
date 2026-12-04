import { useEffect, useMemo, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Wordmark from '../components/Wordmark.jsx';
import Footer from '../components/Footer.jsx';
import Eyebrow from '../components/ui/Eyebrow.jsx';
import Button from '../components/ui/Button.jsx';
import { useWaitlist } from '../waitlist/WaitlistContext.jsx';
import {
  MIN_MEMBERS, MAX_MEMBERS, MIN_AMOUNT, MAX_AMOUNT, SCHEDULES, PAYOUT_METHODS, SAMPLE_NAMES, STEPS,
  todayISO, turnDate, formatDate, money, potSize, emptyState, collectorOf, allClaimed, isComplete,
  paymentStatus, simulateNextRound, loadState, saveState, clearState,
} from './model.js';
import './Susu.css';

const STEP_LABELS = { create: 'Create', members: 'Members', turns: 'Turns', dashboard: 'Dashboard' };
const scheduleLabel = id => SCHEDULES.find(s => s.id === id)?.label;
const newId = () => Math.random().toString(36).slice(2, 10);

/**
 * PALAVA Susu — a demo of a rotating savings group. Pretend money only.
 * The whole group is saved in this browser (see model.js).
 */
export default function SusuPage() {
  const [state, setState] = useState(loadState);
  const openWaitlist = useWaitlist();

  useEffect(() => saveState(state), [state]);

  const goTo = step => {
    setState(s => ({ ...s, step }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    if (!window.confirm('Start a new demo group? This clears the current demo.')) return;
    clearState();
    setState(emptyState());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="susu-top">
        <p className="susu-banner mono" role="note">
          <span className="susu-banner__dot" aria-hidden="true" />
          Demo only. No real money is sent.
        </p>
        <div className="container susu-top__bar">
          <a href="/" aria-label="PALAVA home"><Wordmark /></a>
          <a href="/" className="susu-top__back mono">← Back to PALAVA</a>
        </div>
      </header>

      <main className="susu">
        <div className="susu__aura" aria-hidden="true" />
        <div className="container susu__inner">
          <Eyebrow>Prototype · Susu</Eyebrow>
          <h1 className="susu__title">PALAVA <span className="susu__outline">Susu</span><em className="lime">.</em></h1>
          <p className="susu__intro">
            Save together, the way families always have. Everyone puts in the same amount each round,
            and one member collects the whole pot — until everyone has had a turn.
          </p>

          <Stepper current={state.step} />

          {state.step === 'create' && (
            <CreateStep
              initial={state.group}
              onSubmit={group => setState(s => {
                // Changing the size or dates invalidates turns that were already claimed
                const changed = !s.group || s.group.size !== group.size || s.group.startDate !== group.startDate || s.group.schedule !== group.schedule;
                const members = Array.from({ length: group.size }, (_, i) => s.members[i] || { id: newId(), name: '' });
                return { ...s, group, members, claims: changed ? {} : s.claims, step: 'members' };
              })}
              onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
          )}

          {state.step === 'members' && (
            <MembersStep
              state={state}
              onBack={() => goTo('create')}
              onSubmit={names => {
                setState(s => ({ ...s, members: s.members.map((m, i) => ({ ...m, name: names[i] })), step: 'turns' }));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {state.step === 'turns' && (
            <TurnsStep
              state={state}
              setState={setState}
              onBack={() => goTo('members')}
              onContinue={() => {
                setState(s => ({ ...s, step: 'dashboard', round: 0, demoDate: todayISO(), paid: {}, payout: {}, history: [] }));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {state.step === 'dashboard' && <Dashboard state={state} setState={setState} />}

          {state.step !== 'create' && (
            <div className="susu__reset">
              <button type="button" className="susu-link mono" onClick={reset}>↺ Reset and start a new demo group</button>
            </div>
          )}

          <section className="susu-cta" aria-labelledby="susu-cta-title">
            <h2 id="susu-cta-title" className="susu-cta__title">Want susu on PALAVA<em className="lime">?</em></h2>
            <p className="susu-cta__text">
              PALAVA isn’t live yet. Join the waitlist and we’ll tell you when it launches.
            </p>
            <Button size="lg" onClick={() => openWaitlist('not-sure', 'susu')}>Join the waitlist</Button>
            <p className="susu-cta__fine">
              This is a prototype for feedback. Groups, members and payments here are pretend and stay on this device.
            </p>
          </section>
        </div>
      </main>

      <Footer />
      <Analytics />
    </>
  );
}

/* ------------------------------------------------------------------------ */

function Stepper({ current }) {
  const at = STEPS.indexOf(current);
  return (
    <ol className="susu-steps" aria-label="Demo steps">
      {STEPS.map((s, i) => (
        <li key={s} className={`susu-steps__item ${i < at ? 'is-done' : ''} ${i === at ? 'is-current' : ''}`} aria-current={i === at ? 'step' : undefined}>
          <span className="susu-steps__num mono">{i < at ? '✓' : i + 1}</span>
          <span className="susu-steps__label">{STEP_LABELS[s]}</span>
        </li>
      ))}
    </ol>
  );
}

function StepHeader({ num, title, text }) {
  return (
    <div className="susu-step__head">
      <p className="mono lime">Step {num} of 4</p>
      <h2 className="susu-step__title">{title}</h2>
      {text && <p className="susu-step__text">{text}</p>}
    </div>
  );
}

/* ---- Step 1: create ----------------------------------------------------- */

function CreateStep({ initial, onSubmit, onScrollTop }) {
  const [form, setForm] = useState(() => ({
    name: initial?.name ?? '',
    amount: initial ? String(initial.amount) : '100',
    schedule: initial?.schedule ?? 'biweekly',
    size: initial ? String(initial.size) : '10',
    startDate: initial?.startDate ?? todayISO(),
  }));
  const [errors, setErrors] = useState({});
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const amount = Number(form.amount);
  const size = Number(form.size);
  const pot = Number.isFinite(amount) && Number.isInteger(size) ? amount * size : 0;

  const stepSize = delta => setForm(f => ({ ...f, size: String(Math.min(MAX_MEMBERS, Math.max(MIN_MEMBERS, (Number(f.size) || MIN_MEMBERS) + delta))) }));

  const submit = e => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Give your group a name.';
    if (!Number.isFinite(amount) || amount < MIN_AMOUNT || amount > MAX_AMOUNT) errs.amount = `Enter an amount from ${money(MIN_AMOUNT)} to ${money(MAX_AMOUNT)}.`;
    if (!Number.isInteger(size) || size < MIN_MEMBERS || size > MAX_MEMBERS) errs.size = `Choose ${MIN_MEMBERS} to ${MAX_MEMBERS} members.`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.startDate)) errs.startDate = 'Choose a start date.';
    setErrors(errs);
    if (Object.keys(errs).length) return onScrollTop();
    onSubmit({ name: form.name.trim(), amount: Math.round(amount * 100) / 100, schedule: form.schedule, size, startDate: form.startDate });
  };

  return (
    <form className="susu-step" onSubmit={submit} noValidate>
      <StepHeader num={1} title="Create a group" text="Set the rules everyone agrees to. You can use any pretend amount." />

      <label className="susu-field">
        <span className="susu-field__label mono">Group name</span>
        <input type="text" maxLength={40} value={form.name} onChange={set('name')} placeholder="e.g. Sinkor Sisters" aria-invalid={!!errors.name} />
        {errors.name && <span className="susu-field__err mono">{errors.name}</span>}
      </label>

      <label className="susu-field">
        <span className="susu-field__label mono">Contribution each round (USD)</span>
        <span className="susu-money">
          <span className="susu-money__sign" aria-hidden="true">$</span>
          <input type="number" inputMode="decimal" min={MIN_AMOUNT} max={MAX_AMOUNT} step="1" value={form.amount} onChange={set('amount')} aria-invalid={!!errors.amount} />
        </span>
        {errors.amount && <span className="susu-field__err mono">{errors.amount}</span>}
      </label>

      <div className="susu-field" role="radiogroup" aria-labelledby="susu-schedule-label">
        <span id="susu-schedule-label" className="susu-field__label mono">Schedule</span>
        <div className="susu-seg">
          {SCHEDULES.map(s => (
            <label key={s.id} className={`susu-seg__opt ${form.schedule === s.id ? 'is-active' : ''}`}>
              <input type="radio" name="schedule" value={s.id} checked={form.schedule === s.id} onChange={set('schedule')} />
              {s.label}
            </label>
          ))}
        </div>
      </div>

      <div className="susu-field">
        <label htmlFor="susu-size" className="susu-field__label mono">Number of members ({MIN_MEMBERS}–{MAX_MEMBERS})</label>
        <div className="susu-stepper">
          <button type="button" onClick={() => stepSize(-1)} aria-label="One fewer member" disabled={size <= MIN_MEMBERS}>−</button>
          <input id="susu-size" type="number" inputMode="numeric" min={MIN_MEMBERS} max={MAX_MEMBERS} value={form.size} onChange={set('size')} aria-invalid={!!errors.size} />
          <button type="button" onClick={() => stepSize(1)} aria-label="One more member" disabled={size >= MAX_MEMBERS}>+</button>
        </div>
        {errors.size && <span className="susu-field__err mono">{errors.size}</span>}
      </div>

      <label className="susu-field">
        <span className="susu-field__label mono">Start date (first payout)</span>
        <input type="date" value={form.startDate} onChange={set('startDate')} aria-invalid={!!errors.startDate} />
        <span className="susu-field__hint">Tip: pick a date in the past to see how late payments look.</span>
        {errors.startDate && <span className="susu-field__err mono">{errors.startDate}</span>}
      </label>

      <div className="susu-summary">
        <span className="mono dim">Each pot</span>
        <strong>{pot > 0 ? money(pot) : '—'}</strong>
        <span className="susu-summary__note">{form.amount && form.size ? `${money(amount || 0)} × ${size || 0} members` : ''}</span>
      </div>

      <Button type="submit" size="lg" className="susu-wide">Next: add members</Button>
    </form>
  );
}

/* ---- Step 2: members ---------------------------------------------------- */

function MembersStep({ state, onBack, onSubmit }) {
  const [names, setNames] = useState(() => state.members.map(m => m.name));
  const [error, setError] = useState('');

  const fillSamples = () => setNames(n => n.map((v, i) => v.trim() || SAMPLE_NAMES[i % SAMPLE_NAMES.length]));

  const submit = e => {
    e.preventDefault();
    const clean = names.map(n => n.trim());
    if (clean.some(n => !n)) return setError('Every member needs a name.');
    const lower = clean.map(n => n.toLowerCase());
    if (new Set(lower).size !== lower.length) return setError('Each name must be different, so turns are easy to tell apart.');
    setError('');
    onSubmit(clean);
  };

  return (
    <form className="susu-step" onSubmit={submit} noValidate>
      <StepHeader num={2} title="Add members" text={`${state.group.name} has ${state.group.size} members. Names only — no invites or emails in this demo.`} />

      <button type="button" className="susu-chip-btn" onClick={fillSamples}>Fill empty names with examples</button>

      <ol className="susu-members">
        {names.map((n, i) => (
          <li key={state.members[i].id}>
            <label className="susu-members__row">
              <span className="susu-members__num mono">{String(i + 1).padStart(2, '0')}</span>
              <input
                type="text"
                maxLength={24}
                value={n}
                onChange={e => setNames(list => list.map((v, j) => (j === i ? e.target.value : v)))}
                placeholder={`Member ${i + 1}`}
                aria-label={`Member ${i + 1} name`}
              />
            </label>
          </li>
        ))}
      </ol>

      {error && <p className="susu-field__err mono" role="alert">{error}</p>}

      <div className="susu-actions">
        <button type="button" className="susu-link mono" onClick={onBack}>← Back</button>
        <Button type="submit" size="lg">Next: claim turns</Button>
      </div>
    </form>
  );
}

/* ---- Step 3: claim turns ------------------------------------------------ */

function TurnsStep({ state, setState, onBack, onContinue }) {
  const { group, members, claims } = state;
  const claimedIds = new Set(Object.values(claims));
  const waiting = members.filter(m => !claimedIds.has(m.id));
  const locked = allClaimed(state);
  const [selected, setSelected] = useState(waiting[0]?.id ?? null);
  const active = waiting.some(m => m.id === selected) ? selected : waiting[0]?.id ?? null;
  const activeName = members.find(m => m.id === active)?.name;

  const claim = i => {
    if (locked || claims[i] || !active) return;
    const nextClaims = { ...claims, [i]: active };
    const stillWaiting = members.filter(m => !Object.values(nextClaims).includes(m.id));
    setState(s => ({ ...s, claims: nextClaims }));
    setSelected(stillWaiting[0]?.id ?? null);
  };

  const release = i => {
    if (locked) return;
    const { [i]: removed, ...rest } = claims;
    setState(s => ({ ...s, claims: rest }));
    setSelected(removed);
  };

  const fillRandom = () => {
    const open = Array.from({ length: group.size }, (_, i) => i).filter(i => !claims[i]);
    const people = [...waiting].sort(() => Math.random() - 0.5);
    const next = { ...claims };
    open.forEach((i, k) => { next[i] = people[k].id; });
    setState(s => ({ ...s, claims: next }));
  };

  return (
    <div className="susu-step">
      <StepHeader
        num={3}
        title="Claim turns"
        text="First come, first served. Each member taps an open turn — the earliest turn is paid out first."
      />

      {locked ? (
        <div className="susu-note susu-note--ok" role="status">
          <strong>Schedule locked.</strong> Every turn is claimed, so the payout order can’t change.
        </div>
      ) : (
        <div className="susu-claimer">
          <p className="mono dim">Claiming as</p>
          <div className="susu-claimer__people" role="radiogroup" aria-label="Member claiming a turn">
            {waiting.map(m => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={m.id === active}
                className={`susu-person ${m.id === active ? 'is-active' : ''}`}
                onClick={() => setSelected(m.id)}
              >
                {m.name}
              </button>
            ))}
          </div>
          <p className="susu-claimer__hint">
            <strong>{activeName}</strong>, tap an open turn below. {waiting.length} of {members.length} still to choose.
          </p>
        </div>
      )}

      <ol className="susu-turns">
        {Array.from({ length: group.size }, (_, i) => {
          const who = collectorOf(state, i);
          return (
            <li key={i}>
              {who ? (
                <div className="susu-turn is-claimed">
                  <span className="susu-turn__num mono">Turn {i + 1}</span>
                  <span className="susu-turn__date">{formatDate(turnDate(group.startDate, group.schedule, i))}</span>
                  <span className="susu-turn__who">{who.name}</span>
                  {!locked && (
                    <button type="button" className="susu-turn__release mono" onClick={() => release(i)} aria-label={`Release turn ${i + 1} from ${who.name}`}>
                      Release
                    </button>
                  )}
                </div>
              ) : (
                <button type="button" className="susu-turn is-open" onClick={() => claim(i)} aria-label={`Claim turn ${i + 1} for ${activeName}`}>
                  <span className="susu-turn__num mono">Turn {i + 1}</span>
                  <span className="susu-turn__date">{formatDate(turnDate(group.startDate, group.schedule, i))}</span>
                  <span className="susu-turn__who susu-turn__who--open">Open · tap to claim</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>

      <div className="susu-actions">
        {locked ? (
          <Button size="lg" className="susu-wide" onClick={onContinue}>Open the group dashboard</Button>
        ) : (
          <>
            <button type="button" className="susu-link mono" onClick={onBack}>← Back</button>
            <button type="button" className="susu-chip-btn" onClick={fillRandom}>Claim the rest at random</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---- Step 4: dashboard -------------------------------------------------- */

function Dashboard({ state, setState }) {
  const { group, members, round, demoDate } = state;
  const complete = isComplete(state);
  const pot = potSize(group);
  const paidIds = state.paid[round] || [];
  const collector = complete ? null : collectorOf(state, round);
  const nextUp = round + 1 < group.size ? collectorOf(state, round + 1) : null;
  const method = state.payout[round] || 'mtn';

  const statuses = useMemo(
    () => (complete ? [] : members.map(m => ({ ...m, status: paymentStatus(state, m.id) }))),
    [state, members, complete]
  );
  const lateCount = statuses.filter(m => m.status === 'late').length;

  const togglePaid = id => setState(s => {
    const list = s.paid[s.round] || [];
    return { ...s, paid: { ...s.paid, [s.round]: list.includes(id) ? list.filter(x => x !== id) : [...list, id] } };
  });

  return (
    <div className="susu-step">
      <div className="susu-dash__head">
        <div>
          <p className="mono lime">Step 4 of 4 · Group dashboard</p>
          <h2 className="susu-step__title">{group.name}</h2>
          <p className="susu-step__text">
            {money(group.amount)} {scheduleLabel(group.schedule).toLowerCase()} · {group.size} members · {money(pot)} pot
          </p>
        </div>
        <p className="susu-clock mono">
          Demo date<strong>{formatDate(demoDate)}</strong>
        </p>
      </div>

      {complete ? (
        <div className="susu-card susu-card--done" role="status">
          <p className="mono lime">Cycle complete</p>
          <h3 className="susu-card__big">Everyone has collected<em className="lime">.</em></h3>
          <p className="susu-card__text">
            All {group.size} members received a {money(pot)} pot. In a real group, you could start a new cycle now.
          </p>
        </div>
      ) : (
        <>
          {/* Who collects this round */}
          <section className="susu-card susu-card--collect" aria-labelledby="collect-title">
            <p id="collect-title" className="mono lime">Collecting this round · Turn {round + 1} of {group.size}</p>
            <h3 className="susu-card__big">{collector?.name}</h3>
            <p className="susu-card__pot">{money(pot)}</p>
            <p className="susu-card__text">Payout date {formatDate(turnDate(group.startDate, group.schedule, round))}</p>

            <div className="susu-field" role="radiogroup" aria-labelledby="payout-label">
              <span id="payout-label" className="susu-field__label mono">{collector?.name} chooses payout to</span>
              <div className="susu-seg susu-seg--two">
                {PAYOUT_METHODS.map(p => (
                  <label key={p.id} className={`susu-seg__opt ${method === p.id ? 'is-active' : ''}`}>
                    <input
                      type="radio"
                      name="payout"
                      value={p.id}
                      checked={method === p.id}
                      onChange={() => setState(s => ({ ...s, payout: { ...s.payout, [s.round]: p.id } }))}
                    />
                    {p.label}
                  </label>
                ))}
              </div>
              <span className="susu-field__hint">Display only — nothing is sent to MTN or Orange.</span>
            </div>

            {nextUp && (
              <p className="susu-card__next">
                Next up: <strong>{nextUp.name}</strong> on {formatDate(turnDate(group.startDate, group.schedule, round + 1))}
              </p>
            )}
          </section>

          {/* Contributions this round */}
          <section className="susu-card" aria-labelledby="round-title">
            <div className="susu-card__row">
              <h3 id="round-title" className="susu-card__title">This round’s contributions</h3>
              <p className="mono dim">{paidIds.length} of {members.length} paid · {money(paidIds.length * group.amount)} of {money(pot)}</p>
            </div>
            <div className="susu-progress" aria-hidden="true"><span style={{ width: `${(paidIds.length / members.length) * 100}%` }} /></div>
            {lateCount > 0 && (
              <p className="susu-note susu-note--late">{lateCount} {lateCount === 1 ? 'member is' : 'members are'} late — the due date has passed.</p>
            )}
            <ul className="susu-pay">
              {statuses.map(m => (
                <li key={m.id} className="susu-pay__row">
                  <span className="susu-pay__name">{m.name}</span>
                  <span className={`susu-badge susu-badge--${m.status}`}>
                    {m.status === 'paid' ? 'Paid' : m.status === 'late' ? 'Late' : 'Not paid'}
                  </span>
                  <button
                    type="button"
                    className={`susu-pay__btn ${m.status === 'paid' ? 'is-undo' : ''}`}
                    onClick={() => togglePaid(m.id)}
                    aria-label={m.status === 'paid' ? `Undo: mark ${m.name} as not paid` : `Mark ${m.name} as paid`}
                  >
                    {m.status === 'paid' ? 'Undo' : 'Mark paid'}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <div className="susu-sim">
            <Button size="lg" variant="ghost" className="susu-wide" onClick={() => {
              setState(simulateNextRound);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}>
              {round + 1 < group.size ? 'Simulate next round' : 'Simulate final payout'}
            </Button>
            <p className="susu-field__hint">
              Pays this round’s pot to {collector?.name} and jumps to the day after the next due date. Most members pay automatically; anyone who doesn’t shows as late.
            </p>
          </div>
        </>
      )}

      {/* Full payout schedule */}
      <section className="susu-card" aria-labelledby="schedule-title">
        <h3 id="schedule-title" className="susu-card__title">Payout schedule</h3>
        <ol className="susu-schedule">
          {Array.from({ length: group.size }, (_, i) => {
            const done = state.history.find(h => h.round === i);
            const status = done ? 'done' : i === round ? 'current' : 'upcoming';
            return (
              <li key={i} className={`susu-schedule__row is-${status}`}>
                <span className="susu-schedule__num mono">{String(i + 1).padStart(2, '0')}</span>
                <span className="susu-schedule__main">
                  <span className="susu-schedule__who">{collectorOf(state, i)?.name}</span>
                  <span className="susu-schedule__date">{formatDate(turnDate(group.startDate, group.schedule, i))}</span>
                </span>
                <span className="susu-schedule__pot">{money(pot)}</span>
                <span className="susu-schedule__status mono">
                  {status === 'done'
                    ? `Paid out · ${PAYOUT_METHODS.find(p => p.id === done.method)?.label}${done.late.length ? ` · ${done.late.length} unpaid` : ''}`
                    : status === 'current' ? 'This round' : 'Upcoming'}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
