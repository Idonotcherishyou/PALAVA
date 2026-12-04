import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WaitlistProvider } from '../waitlist/WaitlistContext.jsx';
import LegalPage from './LegalPage.jsx';
import '../styles/tokens.css';
import '../styles/base.css';

const email = <a href="mailto:palavasupport@gmail.com">palavasupport@gmail.com</a>;

const sections = [
  {
    heading: 'What we collect',
    body: [
      'Only what you give us when you join the waitlist: your email address, your first name if you choose to add it, and which plan interests you.',
      'We also note when you signed up and which button you used to open the form. We never ask for bank details, card numbers, ID documents or any other financial or identity information.',
      'To stop spam, our server briefly uses your IP address to limit repeated sign-ups. It isn’t saved with your sign-up and is discarded automatically within an hour.',
    ],
  },
  {
    heading: 'How we use it',
    body: ['Only to contact you about Palava’s launch. Nothing else.'],
  },
  {
    heading: 'Who sees it',
    body: [
      'We don’t sell your information or share it with anyone.',
      'It’s stored with the services that run this website — Vercel, which hosts the site, and Upstash, which provides the database — and they hold it only on our behalf.',
    ],
  },
  {
    heading: 'Removing your details',
    body: [<>Email {email} and ask to be removed. We’ll delete your details from the waitlist.</>],
  },
  {
    heading: 'Questions',
    body: [<>Palava is an early-stage prototype. If anything here is unclear, write to us at {email}.</>],
  },
];

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WaitlistProvider>
      <LegalPage
        eyebrow="Privacy"
        title="Privacy"
        updated="December 2026"
        intro="We collect very little, use it for one thing, and never sell it."
        sections={sections}
      />
    </WaitlistProvider>
  </StrictMode>
);
