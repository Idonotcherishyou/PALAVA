import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WaitlistProvider } from '../waitlist/WaitlistContext.jsx';
import LegalPage from './LegalPage.jsx';
import '../styles/tokens.css';
import '../styles/base.css';

const sections = [
  {
    heading: 'Palava is a prototype',
    body: ['This website is an early-stage prototype of a money-transfer service for the United States to Liberia corridor. The service is not live.'],
  },
  {
    heading: 'Not a money transmitter',
    body: ['Palava is not a licensed money transmitter. No money can be sent, received or held through this site.'],
  },
  {
    heading: 'Illustrative figures',
    body: ['All exchange rates, fees, delivery times, membership plans and prices shown on this site are illustrative. They are not quotes, offers or commitments.'],
  },
  {
    heading: 'The waitlist',
    body: [
      <>Joining the waitlist doesn’t create an account, a subscription or any obligation, and it costs nothing. We’ll only use your details as described in our <a href="/privacy/">privacy page</a>.</>,
    ],
  },
  {
    heading: 'Contact',
    body: [<>Questions? Email <a href="mailto:palavasupport@gmail.com">palavasupport@gmail.com</a>.</>],
  },
];

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WaitlistProvider>
      <LegalPage
        eyebrow="Terms"
        title="Terms"
        updated="December 2026"
        intro="The short version: this is a prototype, and no money moves here."
        sections={sections}
      />
    </WaitlistProvider>
  </StrictMode>
);
