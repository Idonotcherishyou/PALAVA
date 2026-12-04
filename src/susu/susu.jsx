import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WaitlistProvider } from '../waitlist/WaitlistContext.jsx';
import SusuPage from './SusuPage.jsx';
import '../styles/tokens.css';
import '../styles/base.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WaitlistProvider>
      <SusuPage />
    </WaitlistProvider>
  </StrictMode>
);
