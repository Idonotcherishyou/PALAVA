// ---------------------------------------------------------------------------
// ILLUSTRATIVE DATA ONLY.
// These numbers exist so the calculator can show how a quote reads.
// They are NOT live rates, NOT real fees and NOT an offer of service.
// When a real pricing service exists, it replaces this file.
// ---------------------------------------------------------------------------

export const SEND_CURRENCY = { code: 'USD', name: 'US dollar', symbol: '$' };

export const RECEIVE_CURRENCIES = [
  { code: 'LRD', name: 'Liberian dollar', symbol: 'L$', rate: 192.4 },
  { code: 'USD', name: 'US dollar', symbol: '$', rate: 1 },
];

export const DELIVERY_METHODS = [
  { id: 'mobile', label: 'Mobile money', fee: 1.99, eta: 'Typically minutes' },
  { id: 'bank', label: 'Bank deposit', fee: 2.99, eta: '1–2 business days' },
  { id: 'cash', label: 'Cash pickup', fee: 3.49, eta: 'Same day' },
];

export const LIMITS = { min: 10, max: 5000 };

export const DEFAULT_AMOUNT = 500;

// Places in West Africa being considered after launch — not commitments.
export const FUTURE_CORRIDORS = ['Sierra Leone', 'Ghana', 'Guinea', 'Côte d’Ivoire', 'Nigeria'];
