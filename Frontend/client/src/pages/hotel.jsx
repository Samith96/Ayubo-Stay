import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import './Hotel.css';

// Used when the hotel has no photos of its own. Put files in public/images/.
// Missing files simply show the teal gradient tile.
const DEFAULT_GALLERY = ['/images/gallery-1.jpg', '/images/gallery-2.jpg', '/images/gallery-3.jpg'];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Counts a number up from 0 once, e.g. 0 -> 4.6 */
function useCountUp(target, ms = 1100) {
  const [val, setVal] = useState(prefersReducedMotion() ? target : 0);
  useEffect(() => {
    if (typeof target !== 'number' || prefersReducedMotion()) {
      setVal(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / ms, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return val;
}

/* Fades and lifts its children in when scrolled into view */
function Reveal({ children, delay = 0, as: Tag = 'div', className = '' }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

function Stars({ value }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className="pub-stars" role="img" aria-label={`${value} out of 5`}>
      <span className="pub-stars-bg">★★★★★</span>
      <span className="pub-stars-fg" style={{ '--w': `${pct}%` }}>★★★★★</span>
    </span>
  );
}

function Score({ avg, count }) {
  const isNum = typeof avg === 'number' || (avg != null && !Number.isNaN(Number(avg)));
  const target = isNum ? Number(avg) : null;
  const shown = useCountUp(target ?? 0);
  return (
    <div className="pub-score">
      <div className="pub-score-num">{isNum ? shown.toFixed(1) : 'New'}</div>
      <div>
        {isNum && <Stars value={target} />}
        <p>{count ? `from ${count} verified guest ratings` : 'No ratings yet'}</p>
      </div>
    </div>
  );
}

export default function Hotel() {
  const { slug } = useParams();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.publicHotel(slug).then(setD).catch((e) => setErr(e.message));
  }, [slug]);

  if (err) {
    return (
      <main className="pub">
        <div className="pub-state">
          <h1>We could not find this hotel</h1>
          <p className="error">{err}</p>
        </div>
      </main>
    );
  }

  if (!d) {
    return (
      <main className="pub">
        <div className="pub-state" role="status">
          <span className="pub-spinner" aria-hidden="true" />
          <p>Loading hotel…</p>
        </div>
      </main>
    );
  }

  const { hotel } = d;
  const heroImg = hotel.coverImage || '/images/hotel-bg.jpg';
  const gallery = hotel.images?.length ? hotel.images : DEFAULT_GALLERY;

  return (
    <main className="pub">
      <header className="pub-hero" style={{ '--hero': `url('${heroImg}')` }}>
        <div className="pub-hero-photo" />
        <div className="pub-hero-text">
          {hotel.city && <span className="pub-city">{hotel.city}</span>}
          <h1>{hotel.name}</h1>
        </div>
      </header>

      <div className="pub-body">
        <section className="pub-card pub-top">
          <Score avg={d.avgRating} count={d.ratingCount} />
          {hotel.description && <p className="pub-desc">{hotel.description}</p>}
        </section>

        <Reveal as="section" className="pub-gallery-wrap">
          <h2>Take a look</h2>
          <div className="pub-gallery">
            {gallery.slice(0, 3).map((src, i) => (
              <div
                key={src + i}
                className="pub-tile"
                style={{ '--img': `url('${src}')`, transitionDelay: `${i * 90}ms` }}
                role="img"
                aria-label={`${hotel.name} photo ${i + 1}`}
              />
            ))}
          </div>
        </Reveal>

        <section>
          <Reveal as="div">
            <h2>What guests say</h2>
          </Reveal>

          {d.reviews.length === 0 && (
            <Reveal>
              <p className="pub-empty">No public comments yet. Be the first to share how your stay went.</p>
            </Reveal>
          )}

          <div className="pub-reviews">
            {d.reviews.map((r, i) => (
              <Reveal as="blockquote" key={r._id} delay={Math.min(i, 5) * 80} className="pub-card pub-review">
                <div className="pub-avatar" aria-hidden="true">
                  {(r.guestName || 'Guest').trim().charAt(0).toUpperCase()}
                </div>
                <div>
                  <Stars value={r.rating} />
                  <p>{r.comment}</p>
                  <footer>{r.guestName || 'Guest'}</footer>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}