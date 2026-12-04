// ---------------------------------------------------------------------------
// PROTOTYPE PLACEHOLDERS ONLY.
// Tier names, prices and features are for design review. No subscriptions,
// billing or payments exist. Replace with real plan data when it is decided.
// ---------------------------------------------------------------------------

export const MEMBERSHIP_TIERS = [
  {
    id: 'standard',
    name: 'Standard',
    price: 0,
    blurb: 'Everything you need to send home with confidence.',
    features: [
      'Standard transfer fees',
      'Mobile money, bank deposit & cash pickup',
      'Real-time transfer tracking',
      'Saved recipients',
      'Email support',
    ],
    cta: 'Start free',
  },
  {
    id: 'plus',
    name: 'Plus',
    price: 12.99,
    recommended: true,
    blurb: 'For people who send every month.',
    features: [
      'Reduced fees on every transfer',
      '3 fee-free transfers each month',
      'Higher monthly sending limits',
      'Scheduled & recurring transfers',
      'Rate alerts',
      'Priority support',
    ],
    cta: 'Choose Plus',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 49.99,
    blurb: 'For families and businesses moving more.',
    features: [
      '15 fee-free transfers each month',
      'Preferred exchange pricing',
      'Highest sending limits',
      'Shared family recipients',
      'Dedicated concierge support',
      'Early access to new corridors',
    ],
    cta: 'Choose Premium',
  },
];
