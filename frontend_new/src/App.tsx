import { useEffect, useState } from 'react';
import { motion, useReducedMotion, type MotionProps } from 'framer-motion';
import { CalendarDays, Clock3, MapPin, Phone, Flower2 } from 'lucide-react';
import './App.css';

const publicAsset = (path: string) => import.meta.env.BASE_URL + path;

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

const headingVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};
const headingItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

function revealProps(reduceMotion: boolean, delay = 0): MotionProps {
  if (reduceMotion) return { initial: false };
  return {
    initial: { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: 0.65, delay, ease: 'easeOut' },
  };
}

function EucalyptusBranch({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 260 320" aria-hidden="true" focusable="false">
      <g className="eucalyptus-stems">
        <path d="M14 305C66 255 94 195 132 144S202 68 254 18" />
        <path d="M55 255C40 229 33 210 32 187M91 208C66 185 54 166 51 142M130 151C111 126 104 103 107 80M172 105C157 82 154 62 161 39M211 70C211 48 222 31 240 19" />
        <path d="M91 208C119 199 139 184 152 163M130 151C160 147 181 133 196 112M172 105C199 103 221 90 239 69" />
      </g>
      <g className="eucalyptus-leaves">
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--1" cx="32" cy="180" rx="12" ry="23" transform="rotate(-28 32 180)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--2" cx="51" cy="143" rx="12" ry="23" transform="rotate(-23 51 143)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--3" cx="107" cy="78" rx="12" ry="23" transform="rotate(15 107 78)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--4" cx="161" cy="37" rx="12" ry="23" transform="rotate(-15 161 37)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--5" cx="239" cy="17" rx="12" ry="23" transform="rotate(38 239 17)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--6" cx="55" cy="255" rx="12" ry="23" transform="rotate(-43 55 255)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--7" cx="152" cy="163" rx="12" ry="23" transform="rotate(60 152 163)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--8" cx="196" cy="112" rx="12" ry="23" transform="rotate(48 196 112)" />
        <ellipse className="eucalyptus-leaf eucalyptus-leaf--9" cx="239" cy="69" rx="12" ry="23" transform="rotate(58 239 69)" />
      </g>
    </svg>
  );
}


function FloatingPetal({ index }: { index: number }) {
  return (
    <img
      className={`floating-petal floating-petal--${index} is-ready`}
      src={publicAsset("images/watercolor-petal.svg")}
      alt=""
      aria-hidden="true"
      width="48"
      height="72"
      loading="eager"
      decoding="async"
      onError={(event) => { event.currentTarget.style.display = 'none'; }}
    />
  );
}

function getSecondsUntilBetrothal() {
  const target = Date.parse('2027-01-16T11:00:00+05:30');
  return Math.max(0, Math.floor((target - Date.now()) / 1000));
}

function Countdown() {
  const [secondsLeft, setSecondsLeft] = useState(getSecondsUntilBetrothal);

  useEffect(() => {
    const interval = window.setInterval(() => setSecondsLeft(getSecondsUntilBetrothal()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const values: [string, number][] = [
    ['Days', Math.floor(secondsLeft / 86400)],
    ['Hours', Math.floor((secondsLeft % 86400) / 3600)],
    ['Minutes', Math.floor((secondsLeft % 3600) / 60)],
    ['Seconds', secondsLeft % 60],
  ];

  return (
    <>
      <div className="countdown" role="timer" aria-label="Countdown to the betrothal">
        {values.map(([label, value]) => (
          <div className="countdown-unit" key={label}>
            <b>{String(value).padStart(2, '0')}</b>
            <small>{label}</small>
          </div>
        ))}
      </div>
      {secondsLeft === 0 && <p className="started">The celebration has begun!</p>}
    </>
  );
}

function EventCard({ type, reduceMotion }: { type: EventKey; reduceMotion: boolean }) {
  const event = eventData[type];
  const title = type === 'betrothal' ? 'The Betrothal' : 'The Wedding';

  return (
    <motion.div className={`event-card event-card--${type}`} {...revealProps(reduceMotion, 0.08)}>      <div className="event-info">
        <p className="event-date"><CalendarDays aria-hidden="true" /><span>{event.date}</span></p>
        <p className="event-time"><Clock3 aria-hidden="true" /><span>{event.time}</span></p>
        <p className="event-venue"><MapPin aria-hidden="true" /><span>{event.venue}</span></p>
        <div className="actions">
          <a href={maps(event.query)} target="_blank" rel="noreferrer">Get directions</a>
          <a href={calendar(title, event.start, event.venue)} target="_blank" rel="noreferrer">Add to calendar</a>
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeading({ eyebrow, title, description, reduceMotion }: {
  eyebrow: string;
  title: string;
  description: string;
  reduceMotion: boolean;
}) {
  const stagger = reduceMotion ? {} : {
    initial: 'hidden',
    whileInView: 'visible',
    viewport: { once: true, amount: 0.28 },
    variants: headingVariants,
  };
  const item = reduceMotion ? undefined : headingItemVariants;

  return (
    <motion.header className="section-heading" {...stagger}>
      <motion.p className="eyebrow" variants={item}>{eyebrow}</motion.p>
      <motion.h2 variants={item}>{title}</motion.h2>
      <motion.p className="lead" variants={item}>{description}</motion.p>
      <motion.span className="heading-ornament" aria-hidden="true" variants={item}><i /><b>✦</b><i /></motion.span>
    </motion.header>
  );
}

export default function App() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const syncVisibility = () => {
      document.documentElement.dataset.pageHidden = String(document.hidden);
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  return (
    <>
      <div className="ambient-atmosphere" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span className={`ambient-dust ambient-dust--${index + 1}`} key={`dust-${index + 1}`} />
        ))}
        {Array.from({ length: 6 }, (_, index) => (
          <FloatingPetal index={index + 1} key={`petal-${index + 1}`} />
        ))}
        <div className="ambient-botanical" aria-hidden="true">
          <img className="ambient-flower ambient-flower--opening" src={publicAsset("images/watercolor-botanical-spray.webp")} alt="" width="1536" height="1024" loading="eager" fetchPriority="high" decoding="async" />
          <EucalyptusBranch className="ambient-eucalyptus ambient-eucalyptus--one" />
          <img className="ambient-spray ambient-spray--one" src={publicAsset("images/botanical-spray.svg")} alt="" width="360" height="330" loading="eager" decoding="async" />
          <EucalyptusBranch className="ambient-eucalyptus ambient-eucalyptus--two" />
          <img className="ambient-flower ambient-flower--middle" src={publicAsset("images/watercolor-botanical-spray.webp")} alt="" width="1536" height="1024" loading="eager" decoding="async" />
          <EucalyptusBranch className="ambient-eucalyptus ambient-eucalyptus--three" />
          <EucalyptusBranch className="ambient-eucalyptus ambient-eucalyptus--four" />
          <img className="ambient-flower ambient-flower--closing" src={publicAsset("images/watercolor-botanical-spray.webp")} alt="" width="1536" height="1024" loading="eager" decoding="async" />
        </div>
      </div>
      <header className="hero">
        <motion.div
          className="hero-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: 'easeOut' }}
        >

          <img className="hero-wordmark" src={publicAsset("images/anaida-antony-wordmark.png")} alt="Anaida & Antony" width="1070" height="232" fetchPriority="high" decoding="async" />
          <div className="botanical-divider" aria-hidden="true"><i /><span>❧</span><i /></div>
          <p className="tag">Two Hearts, One Promise</p>
          <p className="invitation">We joyfully invite you to witness the beginning of our forever.</p>
          <div className="hero-date">
            <span>JANUARY</span><b>16</b><span>2027 · THRISSUR, KERALA</span>
          </div>
          <Countdown />
        </motion.div>
      </header>

      <main>
        <section className="scripture">
          <span className="scripture-cross" aria-hidden="true">✝</span>
          <motion.img className="scripture-sprig" src={publicAsset("images/scripture-sprig.svg")} alt="" aria-hidden="true" width="180" height="90" loading="lazy" decoding="async" {...revealProps(Boolean(reduceMotion), 0.08)} />
          <motion.blockquote {...revealProps(Boolean(reduceMotion), 0.13)}>“He has made everything beautiful<br /> in its time.”</motion.blockquote>
          <motion.cite {...revealProps(Boolean(reduceMotion), 0.22)}>Ecclesiastes 3:11</motion.cite>
          <motion.span className="scripture-divider" aria-hidden="true" {...revealProps(Boolean(reduceMotion), 0.28)}><i /><b>✦</b><i /></motion.span>
        </section>

        <section className="event-section betrothal-section">
          <SectionHeading
            eyebrow="A beautiful beginning"
            title="The Betrothal"
            description="Join us as we celebrate this beautiful beginning with the blessings of God and our families."
            reduceMotion={Boolean(reduceMotion)}
          />
          <EventCard type="betrothal" reduceMotion={Boolean(reduceMotion)} />
        </section>

        <section className="event-section lunch-section">
          <SectionHeading
            eyebrow="And thereafter"
            title="Lunch Reception"
            description="We warmly invite you to join us for lunch following the betrothal."
            reduceMotion={Boolean(reduceMotion)}
          />
          <motion.div className="lunch-panel" {...revealProps(Boolean(reduceMotion), 0.08)}>            <MapPin aria-hidden="true" />
            <p>Lourdes Centenary Hall, East Fort, Thrissur.</p>
            <div className="actions">
              <a href={maps('Lourdes Centenary Hall, East Fort, Thrissur, Kerala, India')} target="_blank" rel="noreferrer">Get directions</a>
              <a href={calendar('Lunch reminder following betrothal', '20270116/20270117', 'Lourdes Centenary Hall, East Fort, Thrissur')} target="_blank" rel="noreferrer">Add date reminder</a>
            </div>
          </motion.div>
        </section>

        <section className="event-section wedding-section">
          <SectionHeading
            eyebrow="Our next chapter · Deo volente"
            title="The Wedding"
            description="The marriage will be solemnised at Infant Jesus Church, Kidangoor, Angamaly."
            reduceMotion={Boolean(reduceMotion)}
          />
          <EventCard type="wedding" reduceMotion={Boolean(reduceMotion)} />
        </section>

        <section className="contact-section">
          <motion.div className="contact-copy" {...revealProps(Boolean(reduceMotion))}>
            <p className="eyebrow">Sharing the happiness</p>
            <h2>Allen</h2>
            <p>With love and blessings, we look forward to celebrating these special moments with you.</p>
          </motion.div>
          <motion.a className="phone" href="tel:9388435915" {...revealProps(Boolean(reduceMotion), 0.12)}><Phone aria-hidden="true" />9388435915</motion.a>
        </section>
      </main>

      <footer className="invitation-footer">
        <motion.span className="footer-flourish" aria-hidden="true" {...revealProps(Boolean(reduceMotion))}>❧ &nbsp; ❧</motion.span>
        <motion.div className="footer-card" {...revealProps(Boolean(reduceMotion), 0.08)}>          <img className="footer-wordmark" src={publicAsset("images/anaida-antony-wordmark.png")} alt="Anaida & Antony" width="1070" height="232" loading="lazy" decoding="async" />
          <p>January 16 &amp; 26, 2027 · With love, always</p>
          <Flower2 aria-hidden="true" />
        </motion.div>
      </footer>
    </>
  );
}

