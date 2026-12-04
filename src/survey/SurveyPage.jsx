import { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Wordmark from '../components/Wordmark.jsx';
import Footer from '../components/Footer.jsx';
import Eyebrow from '../components/ui/Eyebrow.jsx';
import Button from '../components/ui/Button.jsx';
import { SURVEY_QUESTIONS, COMMENTS_MAX } from '../data/survey.js';
import '../legal/LegalPage.css';
import './SurveyPage.css';

const EMPTY = Object.fromEntries(SURVEY_QUESTIONS.map(q => [q.id, q.type === 'multi' ? [] : '']));

/**
 * The pre-launch survey linked from the welcome email. Anonymous: asks about
 * habits and opinions only, never names, emails or financial details.
 */
export default function SurveyPage() {
  const [answers, setAnswers] = useState(EMPTY);
  const [comments, setComments] = useState('');
  const [company, setCompany] = useState(''); // honeypot
  const [missing, setMissing] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [error, setError] = useState('');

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

    const unanswered = SURVEY_QUESTIONS
      .filter(q => q.required && (q.type === 'multi' ? answers[q.id].length === 0 : !answers[q.id]))
      .map(q => q.id);
    setMissing(unanswered);
    if (unanswered.length) {
      document.getElementById(`q-${unanswered[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setStatus('sending');
    setError('');
    try {
      const source = new URLSearchParams(window.location.search).get('from') === 'email' ? 'email' : 'direct';
      const res = await fetch('/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, comments, company, source }),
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
          ) : (
            <>
              <h1 className="legal__title">Help shape Palava<em className="lime">.</em></h1>
              <p className="legal__updated mono">About 2 minutes · Anonymous</p>
              <p className="legal__intro">Tell us how you send money home today, and what would make it better.</p>

              <form className="survey" onSubmit={submit} noValidate>
                {SURVEY_QUESTIONS.map((q, i) => (
                  <div
                    key={q.id}
                    id={`q-${q.id}`}
                    role={q.type === 'single' ? 'radiogroup' : 'group'}
                    aria-labelledby={`q-${q.id}-label`}
                    aria-describedby={missing.includes(q.id) ? `q-${q.id}-err` : undefined}
                    className={`survey__q ${missing.includes(q.id) ? 'is-missing' : ''}`}
                  >
                    <div className="survey__legend" id={`q-${q.id}-label`}>
                      <span className="survey__num mono">{String(i + 1).padStart(2, '0')}</span>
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
                              onChange={() => choose(q, o.id)}
                            />
                            <span className="survey__mark" aria-hidden="true" />
                            {o.label}
                          </label>
                        );
                      })}
                    </div>
                    {missing.includes(q.id) && (
                      <p id={`q-${q.id}-err`} className="survey__err mono" role="alert">Please choose an answer.</p>
                    )}
                  </div>
                ))}

                <div className="survey__q">
                  <label className="survey__legend" htmlFor="survey-comments">
                    <span className="survey__num mono">{String(SURVEY_QUESTIONS.length + 1).padStart(2, '0')}</span>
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
