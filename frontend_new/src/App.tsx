import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Clock3, MapPin, Phone, Flower2 } from 'lucide-react';
import './App.css';

type EventKey = 'betrothal' | 'wedding';
type EventDetails = { date: string; time: string; venue: string; query: string; start: string };

const eventData: Record<EventKey, EventDetails> = {
  betrothal: {
    date: 'Saturday, January 16, 2027',
    time: '11:00 AM',
    venue: 'Our Lady of Lourdes Metropolitan Cathedral, Thrissur.',
    query: 'Our Lady of Lourdes Metropolitan Cathedral, Thrissur, Kerala, India',
    start: '20270116T053000Z',
  },
  wedding: {
    date: 'Tuesday, January 26, 2027',
    time: '10:30 AM',
    venue: 'Infant Jesus Church, Kidangoor, Angamaly.',
    query: 'Infant Jesus Church, Kidangoor, Angamaly, Kerala, India',
    start: '20270126T050000Z',
  },
};

const maps = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
const calendar = (title: string, date: string, place: string) =>
  `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${date}&ctz=Asia%2FKolkata&location=${encodeURIComponent(place)}`;

function Countdown() {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    const target = Date.parse('2027-01-16T11:00:00+05:30');
    const update = () => setSecondsLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  if (secondsLeft === 0) return <p className="started">The celebration has begun!</p>;

  const values: [string, number][] = [
    ['Days', Math.floor(secondsLeft / 86400)],
    ['Hours', Math.floor((secondsLeft % 86400) / 3600)],
    ['Minutes', Math.floor((secondsLeft % 3600) / 60)],
    ['Seconds', secondsLeft % 60],
  ];

  return (
    <div className="countdown" aria-label="Countdown to the betrothal">
      {values.map(([label, value]) => (
        <div className="countdown-unit" key={label}>
          <b>{String(value).padStart(2, '0')}</b>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}

function EventCard({ type }: { type: EventKey }) {
  const event = eventData[type];
  const title = type === 'betrothal' ? 'The Betrothal' : 'The Wedding';

  return (
    <div className={`event-card event-card--${type}`}>
      <div className="event-info">
        <p className="event-date"><CalendarDays aria-hidden="true" /><span>{event.date}</span></p>
        <p className="event-time"><Clock3 aria-hidden="true" /><span>{event.time}</span></p>
        <p className="event-venue"><MapPin aria-hidden="true" /><span>{event.venue}</span></p>
        <div className="actions">
          <a href={maps(event.query)} target="_blank" rel="noreferrer">Get directions</a>
          <a href={calendar(title, event.start, event.venue)} target="_blank" rel="noreferrer">Add to calendar</a>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <header className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p className="lead">{description}</p>
      <span className="heading-ornament" aria-hidden="true"><i /><b>✦</b><i /></span>
    </header>
  );
}

export default function App() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <div className="petals" aria-hidden="true"><i>✿</i><i>❀</i><i>✧</i><i>❋</i></div>
      <header className="hero">
        <motion.div
          className="hero-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: 'easeOut' }}
        >
          <span className="cross-ornament" aria-hidden="true">✝</span>
          <img className="hero-wordmark" src="/images/anaida-antony-wordmark.png" alt="Anaida & Antony" fetchPriority="high" />
          <div className="botanical-divider" aria-hidden="true"><i /><span>❧</span><i /></div>
          <p className="tag">Two Hearts, One Promise</p>
          <p className="invitation">We joyfully invite you to witness the beginning of our forever.</p>
          <div className="hero-date">
            <span>JANUARY</span><b>16</b><span>2027 · THRISSUR, KERALA</span>
          </div>
          <Countdown />
        </motion.div>
        <img className="hero-botanical hero-botanical--top" src="/images/botanical-spray.svg" alt="" aria-hidden="true" />
        <img className="hero-botanical hero-botanical--bottom" src="/images/botanical-spray.svg" alt="" aria-hidden="true" />
      </header>

      <main>
        <section className="scripture">
          <span className="scripture-cross" aria-hidden="true">✝</span>
          <img className="scripture-sprig" src="/images/scripture-sprig.svg" alt="" aria-hidden="true" />
          <blockquote>“He has made everything beautiful<br /> in its time.”</blockquote>
          <cite>Ecclesiastes 3:11</cite>
        </section>

        <section className="event-section betrothal-section">
          <SectionHeading
            eyebrow="A beautiful beginning"
            title="The Betrothal"
            description="Join us as we celebrate this beautiful beginning with the blessings of God and our families."
          />
          <EventCard type="betrothal" />
        </section>

        <section className="event-section lunch-section">
          <SectionHeading
            eyebrow="And thereafter"
            title="Lunch Reception"
            description="We warmly invite you to join us for lunch following the betrothal."
          />
          <div className="lunch-panel">
            <MapPin aria-hidden="true" />
            <p>Lourdes Centenary Hall, East Fort, Thrissur.</p>
            <div className="actions">
              <a href={maps('Lourdes Centenary Hall, East Fort, Thrissur, Kerala, India')} target="_blank" rel="noreferrer">Get directions</a>
              <a href={calendar('Lunch reminder following betrothal', '20270116/20270117', 'Lourdes Centenary Hall, East Fort, Thrissur')} target="_blank" rel="noreferrer">Add date reminder</a>
            </div>
          </div>
        </section>

        <section className="event-section wedding-section">
          <SectionHeading
            eyebrow="Our next chapter · Deo volente"
            title="The Wedding"
            description="The marriage will be solemnised at Infant Jesus Church, Kidangoor, Angamaly."
          />
          <EventCard type="wedding" />
        </section>

        <section className="contact-section">
          <p className="eyebrow">Sharing the happiness</p>
          <h2>Allen</h2>
          <p>With love and blessings, we look forward to celebrating these special moments with you.</p>
          <a className="phone" href="tel:9388435915"><Phone aria-hidden="true" />9388435915</a>
        </section>
      </main>

      <footer className="invitation-footer">
        <span className="footer-flourish" aria-hidden="true">❧ &nbsp; ✝ &nbsp; ❧</span>
        <div className="footer-card">
          <img className="footer-wordmark" src="/images/anaida-antony-wordmark.png" alt="Anaida & Antony" loading="lazy" />
          <p>January 16 &amp; 26, 2027 · With love, always</p>
          <Flower2 aria-hidden="true" />
        </div>
      </footer>
    </>
  );
}
