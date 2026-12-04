// ---------------------------------------------------------------------------
// PALAVA Susu demo — the rules and the saved state.
// Pretend money only: nothing here talks to a server. The whole demo group
// lives in this browser's localStorage so it survives a refresh.
// ---------------------------------------------------------------------------

export const MIN_MEMBERS = 5;
export const MAX_MEMBERS = 20;
export const MIN_AMOUNT = 5;
export const MAX_AMOUNT = 5000;

export const SCHEDULES = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'biweekly', label: 'Every two weeks' },
  { id: 'monthly', label: 'Monthly' },
];

export const PAYOUT_METHODS = [
  { id: 'mtn', label: 'MTN MoMo' },
  { id: 'orange', label: 'Orange Money' },
];

export const SAMPLE_NAMES = [
  'Musu', 'Boima', 'Garmai', 'Varney', 'Fatu', 'Mulbah', 'Jartu', 'Siaffa', 'Korto', 'Saye',
  'Tenneh', 'Wleh', 'Comfort', 'Edwin', 'Kpana', 'Josephine', 'Momo', 'Yah', 'Sando', 'Zoe',
];

// --- Dates (kept as "YYYY-MM-DD" in local time, so no timezone surprises) ---

const pad = n => String(n).padStart(2, '0');
const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

export const todayISO = () => toISO(new Date());

export function addDays(iso, days) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

/** Adds months, keeping the day where possible (31 Jan + 1 month = 28/29 Feb). */
function addMonths(iso, months) {
  const d = fromISO(iso);
  const day = d.getDate();
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, lastDay));
  return toISO(target);
}

/** Date of turn i (0-based): turn 1 pays out on the start date. */
export function turnDate(startDate, schedule, i) {
  if (schedule === 'weekly') return addDays(startDate, 7 * i);
  if (schedule === 'monthly') return addMonths(startDate, i);
  return addDays(startDate, 14 * i);
}

export const formatDate = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) =>
  fromISO(iso).toLocaleDateString('en-US', opts);

export const money = n =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 1 ? 2 : 0 });

export const potSize = group => group.amount * group.size;

// --- State ------------------------------------------------------------------

export const STEPS = ['create', 'members', 'turns', 'dashboard'];

export const emptyState = () => ({
  version: 1,
  step: 'create',
  group: null,         // { name, amount, schedule, size, startDate }
  members: [],         // [{ id, name }]
  claims: {},          // { turnIndex: memberId }
  round: 0,            // current round (0-based); === size when the cycle is complete
  demoDate: null,      // the demo's "today"; moves forward with "Simulate next round"
  paid: {},            // { round: [memberId, ...] }
  payout: {},          // { round: 'mtn' | 'orange' }
  history: [],         // closed rounds: { round, collectorId, method, paid: [...], late: [...unpaid at payout] }
});

/** The member who collects on a turn, or null if it's unclaimed. */
export const collectorOf = (state, i) => state.members.find(m => m.id === state.claims[i]) || null;

export const allClaimed = state =>
  state.group && Array.from({ length: state.group.size }, (_, i) => state.claims[i]).every(Boolean);

export const isComplete = state => state.group && state.round >= state.group.size;

/** Status of a member's contribution in the current round. */
export function paymentStatus(state, memberId) {
  if ((state.paid[state.round] || []).includes(memberId)) return 'paid';
  const due = turnDate(state.group.startDate, state.group.schedule, state.round);
  return state.demoDate > due ? 'late' : 'unpaid';
}

/**
 * "Simulate next round": closes the current round (the collector receives the
 * pot), moves the demo clock to the day after the next round's due date, and
 * pretends most members paid on time — leaving one or two unpaid, so the
 * "Late" status shows up. Deterministic, so the demo behaves the same each time.
 */
export function simulateNextRound(state) {
  const { group, members, round } = state;
  const paidNow = state.paid[round] || [];
  const closed = {
    round,
    collectorId: state.claims[round],
    method: state.payout[round] || 'mtn',
    paid: paidNow,
    late: members.map(m => m.id).filter(id => !paidNow.includes(id)),
  };
  const next = round + 1;
  const history = [...state.history, closed];

  if (next >= group.size) {
    return { ...state, round: next, history, demoDate: addDays(turnDate(group.startDate, group.schedule, round), 1) };
  }

  const behind = members.length > 6 ? 2 : 1;
  const unpaid = new Set(Array.from({ length: behind }, (_, k) => members[(next * 3 + k * 5) % members.length].id));
  return {
    ...state,
    round: next,
    history,
    demoDate: addDays(turnDate(group.startDate, group.schedule, next), 1),
    paid: { ...state.paid, [next]: members.map(m => m.id).filter(id => !unpaid.has(id)) },
  };
}

// --- Saving in the browser ---------------------------------------------------

const KEY = 'palava-susu-demo';

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.version === 1 && STEPS.includes(saved.step)) return { ...emptyState(), ...saved };
  } catch {
    /* private mode, blocked storage or old data — start fresh */
  }
  return emptyState();
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked — the demo still works, it just won't survive a refresh */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
