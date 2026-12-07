// Survey questions — shared by the survey page and the server (/api/survey.js),
// which only accepts these exact answer ids. To change a question, edit it here.
//
// Everyone first answers LOCATION_QUESTION, then sees one path:
//   SURVEY_QUESTIONS_US — senders in the US: the topics promised in the welcome
//                         email, plus monthly amount sent and preferred currency
//   SURVEY_QUESTIONS_LR — receivers in Liberia

export const LOCATION_QUESTION = {
  id: 'location',
  type: 'single',
  required: true,
  question: 'Where do you live?',
  options: [
    { id: 'us', label: 'United States' },
    { id: 'liberia', label: 'Liberia' },
  ],
};

export const SURVEY_QUESTIONS_US = [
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
    id: 'amount',
    type: 'single',
    required: true,
    question: 'About how much do you send to Liberia in a typical month?',
    hint: 'All transfers added together, in US dollars.',
    options: [
      { id: 'under-100', label: 'Under $100' },
      { id: '100-250', label: '$100 – $250' },
      { id: '250-500', label: '$250 – $500' },
      { id: '500-1000', label: '$500 – $1,000' },
      { id: 'over-1000', label: 'More than $1,000' },
      { id: 'varies', label: 'It varies a lot' },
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
    id: 'currency',
    type: 'single',
    required: true,
    question: 'Which currency would your family rather receive?',
    options: [
      { id: 'usd', label: 'US dollars' },
      { id: 'lrd', label: 'Liberian dollars' },
      { id: 'either', label: 'Either — let them choose each time' },
      { id: 'not-sure', label: 'Not sure' },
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

export const SURVEY_QUESTIONS_LR = [
  {
    id: 'lr-frequency',
    type: 'single',
    required: true,
    question: 'How often do you receive money from family or friends abroad?',
    options: [
      { id: 'weekly', label: 'Weekly' },
      { id: 'every-two-weeks', label: 'Every two weeks' },
      { id: 'monthly', label: 'Monthly' },
      { id: 'few-times-a-year', label: 'A few times a year' },
      { id: 'rarely', label: 'Rarely or not yet' },
    ],
  },
  {
    id: 'lr-from',
    type: 'multi',
    required: true,
    question: 'Where does the money usually come from?',
    hint: 'Choose all that apply.',
    options: [
      { id: 'us', label: 'United States' },
      { id: 'uk', label: 'United Kingdom' },
      { id: 'europe', label: 'Europe' },
      { id: 'canada', label: 'Canada' },
      { id: 'africa', label: 'Another African country' },
      { id: 'other', label: 'Somewhere else' },
    ],
  },
  {
    id: 'lr-method',
    type: 'multi',
    required: true,
    question: 'How do you usually receive it?',
    hint: 'Choose all that apply.',
    options: [
      { id: 'mtn-momo', label: 'MTN MoMo' },
      { id: 'orange-money', label: 'Orange Money' },
      { id: 'bank', label: 'Bank account' },
      { id: 'cash-pickup', label: 'Cash pickup at an agent' },
      { id: 'by-hand', label: 'Someone brings it by hand' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'lr-currency',
    type: 'single',
    required: true,
    question: 'Which currency would you rather receive?',
    options: [
      { id: 'usd', label: 'US dollars' },
      { id: 'lrd', label: 'Liberian dollars' },
      { id: 'either', label: 'Either, depending on what I need' },
      { id: 'not-sure', label: 'Not sure' },
    ],
  },
  {
    id: 'lr-problems',
    type: 'multi',
    required: true,
    question: 'What makes receiving money hard?',
    hint: 'Choose all that apply.',
    options: [
      { id: 'cash-out-fees', label: 'Cash-out fees' },
      { id: 'travel-wait', label: 'Travelling or waiting in line to collect' },
      { id: 'late', label: 'Money arrives late' },
      { id: 'less-than-sent', label: 'Getting less than was sent' },
      { id: 'poor-rate', label: 'Poor exchange rate' },
      { id: 'no-agent-cash', label: 'Agent has no cash' },
      { id: 'id-name', label: 'ID or name problems' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'lr-uses',
    type: 'multi',
    required: true,
    question: 'What is the money mostly used for?',
    hint: 'Choose all that apply.',
    options: [
      { id: 'food-household', label: 'Food and household needs' },
      { id: 'school-fees', label: 'School fees' },
      { id: 'rent', label: 'Rent' },
      { id: 'medical', label: 'Medical bills' },
      { id: 'business', label: 'Business' },
      { id: 'savings-susu', label: 'Savings or susu' },
      { id: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'lr-susu',
    type: 'single',
    required: true,
    question: 'Are you part of a susu?',
    options: [
      { id: 'yes-now', label: 'Yes, right now' },
      { id: 'used-to', label: 'I used to be' },
      { id: 'interested', label: 'No, but I’m interested' },
      { id: 'no', label: 'No' },
    ],
  },
  {
    id: 'lr-billpay',
    type: 'single',
    required: true,
    question: 'Would you like family abroad to pay bills like school fees, LEC or hospital bills directly for you?',
    options: [
      { id: 'yes', label: 'Yes' },
      { id: 'maybe', label: 'Maybe' },
      { id: 'no', label: 'No' },
    ],
  },
];

/** Question list for each answer to LOCATION_QUESTION. */
export const SURVEY_PATHS = {
  us: SURVEY_QUESTIONS_US,
  liberia: SURVEY_QUESTIONS_LR,
};

export const COMMENTS_MAX = 600;
