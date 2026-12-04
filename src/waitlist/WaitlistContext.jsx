import { createContext, useCallback, useContext, useState } from 'react';
import WaitlistModal from './WaitlistModal.jsx';
import { track } from '../lib/track.js';

const WaitlistContext = createContext(() => {});

/**
 * Makes `openWaitlist(plan, source)` available to any component.
 * plan: 'standard' | 'plus' | 'premium' | 'not-sure' — pre-selects the form.
 * source: which button opened it (saved with the sign-up, useful later).
 */
export function WaitlistProvider({ children }) {
  const [state, setState] = useState({ open: false, plan: 'not-sure', source: '', session: 0 });

  const openWaitlist = useCallback((plan = 'not-sure', source = '') => {
    if (source) track(source);
    setState(s => ({ open: true, plan, source, session: s.session + 1 }));
  }, []);
  const close = useCallback(() => setState(s => ({ ...s, open: false })), []);

  return (
    <WaitlistContext.Provider value={openWaitlist}>
      {children}
      {state.open && (
        <WaitlistModal key={state.session} plan={state.plan} source={state.source} onClose={close} />
      )}
    </WaitlistContext.Provider>
  );
}

export const useWaitlist = () => useContext(WaitlistContext);
