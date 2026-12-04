import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WaitlistProvider } from '../waitlist/WaitlistContext.jsx';
import SurveyPage from './SurveyPage.jsx';
import '../styles/tokens.css';
import '../styles/base.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WaitlistProvider>
      <SurveyPage />
    </WaitlistProvider>
  </StrictMode>
);
