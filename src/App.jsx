import { useEffect } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Membership from './components/Membership.jsx';
import Marquee from './components/Marquee.jsx';
import Corridor from './components/Corridor.jsx';
import Principles from './components/Principles.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  // Links like /#about from the Privacy or Terms pages arrive before React has
  // rendered the section, so the browser can't jump to it. Do it once rendered.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Membership />
        <Marquee items={['Transparent', 'Convenient', 'Secure', 'United States', 'Liberia', 'The art of moving money']} />
        <Corridor />
        <Principles />
      </main>
      <Footer />
    </>
  );
}
