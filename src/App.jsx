import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Membership from './components/Membership.jsx';
import Marquee from './components/Marquee.jsx';
import Corridor from './components/Corridor.jsx';
import Principles from './components/Principles.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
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
