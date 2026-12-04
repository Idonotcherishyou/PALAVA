// Survey questions — shared by the survey page and the server (/api/survey.js),
// which only accepts these exact answer ids. To change a question, edit it here.
// Covers the four topics promised in the welcome email.

export const SURVEY_QUESTIONS = [
  {
    id: 'frequency',
    type: 'single',
    required: true,
    question: 'How often do you send money to Liberia?',
    options: [
      { id: 'weekly', label: 'Weekly' },
      { id: 'every-two-weeks', label: 'Every two weeks' },
      { id: 'monthly', label: 'Monthly' },
      { id: 'few-times-a-year', label: 'A few times a year' },
      { id: 'rarely', label: 'Rarely or not yet' },
    ],
  },
  {
    id: 'services',
    type: 'multi',
    required: true,
    question: 'Which service do you use now?',
    hint: 'Choose all that apply.',
    options: [
      { id: 'western-union', label: 'Western Union' },
      { id: 'moneygram', label: 'MoneyGram' },
      { id: 'remitly', label: 'Remitly' },
      { id: 'worldremit', label: 'WorldRemit' },
      { id: 'sendwave', label: 'Sendwave' },
      { id: 'ria', label: 'Ria' },
      { id: 'mobile-money', label: 'Mobile money app' },
      { id: 'carried-cash', label: 'Cash carried by friends or family' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'fees',
    type: 'single',
    required: true,
    question: 'About how much do you pay in fees for a typical transfer?',
    options: [
      { id: 'under-5', label: 'Under $5' },
      { id: '5-10', label: '$5 – $10' },
      { id: '10-20', label: '$10 – $20' },
      { id: 'over-20', label: 'More than $20' },
      { id: 'not-sure', label: 'Not sure' },
    ],
  },
  {
    id: 'frustrations',
    type: 'multi',
    required: true,
    question: 'What frustrates you most about sending money home?',
    hint: 'Choose all that apply.',
    options: [
      { id: 'high-fees', label: 'High fees' },
      { id: 'poor-rates', label: 'Poor exchange rates' },
      { id: 'hidden-costs', label: 'Costs I can’t see upfront' },
      { id: 'slow', label: 'Slow delivery' },
      { id: 'hard-to-collect', label: 'Hard for family to collect' },
      { id: 'unreliable', label: 'Transfers held or failing' },
      { id: 'confusing', label: 'Confusing apps or websites' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'membership',
    type: 'single',
    required: true,
    question: 'Would a monthly plan with lower fees work for you?',
    options: [
      { id: 'yes', label: 'Yes, if it saves me money' },
      { id: 'maybe', label: 'Maybe — depends on the price' },
      { id: 'no', label: 'No, I’d rather pay per transfer' },
    ],
  },
];

export const COMMENTS_MAX = 600;
