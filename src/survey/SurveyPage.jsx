import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Wordmark from '../components/Wordmark.jsx';
import Footer from '../components/Footer.jsx';
import Eyebrow from '../components/ui/Eyebrow.jsx';
import Button from '../components/ui/Button.jsx';
import { LOCATION_QUESTION, SURVEY_PATHS, COMMENTS_MAX } from '../data/survey.js';
import '../legal/LegalPage.css';
import './SurveyPage.css';

// One blank answer per question across both paths
const EMPTY = Object.fromEntries(
  Object.values(SURVEY_PATHS).flat().map(q => [q.id, q.type === 'multi' ? [] : ''])
);

const isAnswered = (q, answers) => (q.type === 'multi' ? answers[q.id].length > 0 : !!answers[q.id]);

// How each path is described on screen 2
const PATH_COPY = {
  us: { badge: 'Sending from the US', intro: 'Tell us how you send money home today, and what would make it better.' },
  liberia: { badge: 'Receiving in Liberia', intro: 'Tell us how you receive money from family abroad, and what would make it easier.' },
};

/*
 * The address keeps track of the screen, so the browser's Back button and a
 * refresh both land in the right place:
 *   /survey             screen 1: where do you live?
 *   /survey?from=us     screen 2: US senders' questions
 *   /survey?from=liberia
 * The welcome email links to /survey?from=email. That still counts as coming
 * from the email: picking a path then gives /survey?from=us&ref=email.
 */
function readUrl() {
  const params = new URLSearchParams(window.location.search);
  const from = params.get('from');
  return {
    location: SURVEY_PATHS[from] ? from : '',
    fromEmail: from === 'email' || params.get('ref') === 'email',
  };
}

function surveyUrl(location, fromEmail) {
  const params = new URLSearchParams();
  if (location) params.set('from', location);
  if (fromEmail) params.set(location ? 'ref' : 'from', 'email');
  const query = params.toString();
  return `${window.location.pathname}${query ? `?${query}` : ''}`;
}

/**
 * The pre-launch survey linked from the welcome email. Anonymous: asks about
 * habits and opinions only, never names, emails or financial details.
 * Screen 1 asks where you live; screen 2 shows that path's questions —
 * senders in the US or receivers in Liberia.
 */
export default function SurveyPage() {
  const [{ location, fromEmail }, setUrlState] = useState(readUrl);
  const [answers, setAnswers] = useState(EMPTY);
  const [comments, setComments] = useState('');
  const [company, setCompany] = useState(''); // honeypot
  const [missing, setMissing] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [error, setError] = useState('');

  const pathQuestions = SURVEY_PATHS[location] || [];

  // Browser Back/Forward: follow the address
  useEffect(() => {
    const onPop = () => {
      setUrlState(readUrl());
      setMissing([]);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const choosePath = id => {
    window.history.pushState({ surveyPath: id }, '', surveyUrl(id, fromEmail));
    setUrlState(s => ({ ...s, location: id }));
    setMissing([]);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const changePath = () => {
    // If screen 2 was opened from screen 1, going back is the same as Back;
    // if the page was loaded straight onto screen 2, add screen 1 instead.
    if (window.history.state?.surveyPath) return window.history.back();
    window.history.pushState(null, '', surveyUrl('', fromEmail));
    setUrlState(s => ({ ...s, location: '' }));
    setMissing([]);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const choose = (q, optionId) => {
    setAnswers(a => {
      if (q.type === 'single') return { ...a, [q.id]: optionId };
      const list = a[q.id];
      return { ...a, [q.id]: list.includes(optionId) ? list.filter(x => x !== optionId) : [...list, optionId] };
    });
    setMissing(m => m.filter(id => id !== q.id));
  };

  const submit = async e => {
    e.preventDefault();
    if (status === 'sending') return;

    const unanswered = pathQuestions.filter(q => q.required && !isAnswered(q, answers)).map(q => q.id);
    setMissing(unanswered);
    if (unanswered.length) {
      document.getElementById(`q-${unanswered[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: {
            [LOCATION_QUESTION.id]: location,
            ...Object.fromEntries(pathQuestions.map(q => [q.id, answers[q.id]])),
          },
          comments,
          company,
          source: fromEmail ? 'email' : 'direct',
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
      setStatus('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  return (
    <>
      <header className="legal-nav">
        <div className="container legal-nav__bar">
          <a href="/" className="legal-nav__brand" aria-label="Palava home"><Wordmark /></a>
          <a href="/" className="legal-nav__back mono">← Back to Palava</a>
        </div>
      </header>

      <main className="legal">
        <div className="legal__aura" aria-hidden="true" />
        <div className="container legal__inner">
          <Eyebrow>Survey</Eyebrow>

          {status === 'done' ? (
            <div className="survey__done" role="status">
              <h1 className="legal__title">Thank you<em className="lime">.</em></h1>
              <p className="legal__intro">Your answers will shape what we build.</p>
              <p className="survey__done-text">
                We read every response. You’ll hear from us when Palava launches on the
                US → Liberia corridor.
              </p>
              <Button href="/" size="lg">Back to Palava</Button>
            </div>
          ) : !location ? (
            /* ---- Screen 1: where do you live? ---- */
            <div className="survey-start">
              <h1 className="legal__title survey-start__title">Where do you live<em className="lime">?</em></h1>
              <p className="legal__updated mono">A 2-minute anonymous survey</p>

              <div className="survey-start__choices">
                {LOCATION_QUESTION.options.map(o => (
                  <button key={o.id} type="button" className={`survey-choice survey-choice--${o.id}`} onClick={() => choosePath(o.id)}>
                    <Flag country={o.id} />
                    <span className="survey-choice__label">{o.label}</span>
                    <span className="survey-choice__sub mono">{o.id === 'us' ? 'I send money home' : 'I receive money'}</span>
                    <span className="survey-choice__arrow" aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* ---- Screen 2: that path's questions ---- */
            <>
              <div className="survey-path">
                <span className="survey-path__badge mono">
                  <Flag country={location} small />
                  {PATH_COPY[location].badge}
                </span>
                <button type="button" className="survey-path__change mono" onClick={changePath}>← Change</button>
              </div>

              <h1 className="legal__title">Help shape Palava<em className="lime">.</em></h1>
              <p className="legal__updated mono">About 2 minutes · Anonymous</p>
              <p className="legal__intro">{PATH_COPY[location].intro}</p>

              <form className="survey" onSubmit={submit} noValidate>
                {pathQuestions.map((q, i) => (
                  <Question
                    key={q.id}
                    q={q}
                    label={String(i + 1).padStart(2, '0')}
                    answers={answers}
                    missing={missing}
                    onChoose={choose}
                  />
                ))}

                <div className="survey__q">
                  <label className="survey__legend" htmlFor="survey-comments">
                    <span className="survey__num mono">{String(pathQuestions.length + 1).padStart(2, '0')}</span>
                    <span className="survey__question">Anything else you’d like us to know?</span>
                    <span className="survey__hint mono">Optional · Please don’t include bank, card or ID details</span>
                  </label>
                  <div className="survey__options">
                    <textarea
                      id="survey-comments"
                      className="survey__textarea"
                      rows={5}
                      maxLength={COMMENTS_MAX}
                      value={comments}
                      onChange={e => setComments(e.target.value)}
                    />
                    <p className="survey__count mono">{comments.length} / {COMMENTS_MAX}</p>
                  </div>
                </div>

                {/* Honeypot for bots: hidden from people and screen readers */}
                <input
                  className="survey__hp"
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                />

                <div className="survey__submit">
                  {missing.length > 0 && (
                    <p className="survey__err mono" role="alert">
                      {missing.length === 1 ? 'One question still needs an answer.' : `${missing.length} questions still need an answer.`}
                    </p>
                  )}
                  {status === 'error' && <p className="survey__err mono" role="alert">{error}</p>}
                  <Button type="submit" size="lg" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Sending…' : 'Send my answers'}
                  </Button>
                  <p className="survey__fine">
                    Your answers are anonymous and aren’t linked to your email. See our <a href="/privacy/">Privacy</a> page.
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
      <Analytics />
    </>
  );
}

/** Simple flags drawn in code, so they look the same on every phone. */
function Flag({ country, small = false }) {
  const cls = `survey-flag ${small ? 'survey-flag--small' : ''}`;
  const stripes = country === 'us' ? 13 : 11;
  const h = 100 / stripes;
  return (
    <svg className={cls} viewBox="0 0 190 100" aria-hidden="true" preserveAspectRatio="none">
      {Array.from({ length: stripes }, (_, i) => (
        <rect key={i} x="0" y={i * h} width="190" height={h + 0.5} fill={i % 2 ? '#fff' : '#BF0A30'} />
      ))}
      {country === 'us' ? (
        <rect x="0" y="0" width="76" height={h * 7} fill="#0A3161" />
      ) : (
        <>
          <rect x="0" y="0" width={h * 5} height={h * 5} fill="#002868" />
          <polygon
            fill="#fff"
            transform={`translate(${h * 2.5} ${h * 2.5}) scale(${h * 0.17})`}
            points="0,-10 2.35,-3.24 9.51,-3.09 3.8,1.24 5.88,8.09 0,4 -5.88,8.09 -3.8,1.24 -9.51,-3.09 -2.35,-3.24"
          />
        </>
      )}
    </svg>
  );
}

/** One survey question with tappable answer chips. */
function Question({ q, label, answers, missing, onChoose }) {
  const isMissing = missing.includes(q.id);
  return (
    <div
      id={`q-${q.id}`}
      role={q.type === 'single' ? 'radiogroup' : 'group'}
      aria-labelledby={`q-${q.id}-label`}
      aria-describedby={isMissing ? `q-${q.id}-err` : undefined}
      className={`survey__q ${isMissing ? 'is-missing' : ''}`}
    >
      <div className="survey__legend" id={`q-${q.id}-label`}>
        <span className="survey__num mono">{label}</span>
        <span className="survey__question">{q.question}</span>
        {q.hint && <span className="survey__hint mono">{q.hint}</span>}
      </div>
      <div className="survey__options">
        {q.options.map(o => {
          const checked = q.type === 'multi' ? answers[q.id].includes(o.id) : answers[q.id] === o.id;
          return (
            <label key={o.id} className={`survey__chip ${checked ? 'is-active' : ''}`}>
              <input
                type={q.type === 'multi' ? 'checkbox' : 'radio'}
                name={q.id}
                value={o.id}
                checked={checked}
                onChange={() => onChoose(q, o.id)}
              />
              <span className="survey__mark" aria-hidden="true" />
              {o.label}
            </label>
          );
        })}
      </div>
      {isMissing && (
        <p id={`q-${q.id}-err`} className="survey__err mono" role="alert">Please choose an answer.</p>
      )}
    </div>
  );
}
