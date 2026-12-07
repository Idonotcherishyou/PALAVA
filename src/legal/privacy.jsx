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
      'To stop spam, our server briefly uses your IP address to limit repeated sign-ups and survey responses. It isn’t saved with them and is discarded automatically within an hour.',
    ],
  },
  {
    heading: 'The survey',
    body: [
      'Our short survey is optional and anonymous. We save your answers and any comment you write, with the time you sent them — but not your name, email address or IP address, so responses can’t be linked to you or your sign-up.',
      'It asks where you live (the United States or Liberia) and how you send or receive money today — never for bank details, card numbers or ID. Please don’t include personal details in the comment box.',
    ],
  },
  {
    heading: 'Visit statistics',
    body: [
      'To understand how the site is used, we count visits with Vercel Web Analytics. It uses no cookies and doesn’t identify you — we only see totals, such as how many people visited, which pages they viewed, the type of device and the country they visited from.',
      'We also keep anonymous counts of which buttons are clicked, for example how many people chose the Plus plan or shared the site on WhatsApp. These are running totals only and aren’t linked to you or your sign-up.',
    ],
  },
  {
    heading: 'How we use it',
    body: [
      'Your waitlist details are used only to contact you about Palava: a welcome email when you join, an invitation to our optional survey, and news about our launch. Nothing else.',
      'Every email has an unsubscribe link. Using it removes you from the waitlist straight away.',
    ],
  },
  {
    heading: 'Who sees it',
    body: [
      'We don’t sell your information or share it with anyone.',
      'It’s stored with the services that run this website — Vercel, which hosts the site, and Upstash, which provides the database — and our emails are sent through Resend. They handle it only on our behalf.',
    ],
  },
  {
    heading: 'Removing your details',
    body: [<>Use the unsubscribe link in any of our emails, or email {email} and ask to be removed. We’ll delete your details from the waitlist.</>],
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
