import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import App from './App.jsx';
import { WaitlistProvider } from './waitlist/WaitlistContext.jsx';
import './styles/tokens.css';
import './styles/base.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WaitlistProvider>
      <App />
      <Analytics />
    </WaitlistProvider>
  </StrictMode>
);
