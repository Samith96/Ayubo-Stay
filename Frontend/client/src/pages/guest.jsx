import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import './Guest.css';

const QUICK = {
  service: ['Extra towels', 'Housekeeping', 'Room service', 'Late check-out'],
  issue: ['Air conditioning', 'Hot water', 'Noise', 'Wi-Fi'],
};
const RATING_LABELS = ['', 'Poor', 'Could be better', 'Okay', 'Good', 'Excellent'];

export default function Guest() {
  const { token } = useParams();
  const [info, setInfo] = useState(null);
  const [loadErr, setLoadErr] = useState(''); // room could not be loaded
  const [err, setErr] = useState('');         // a form failed to send
  const [sent, setSent] = useState('');
  const [sending, setSending] = useState(false);
  const [req, setReq] = useState({ message: '', type: 'service', guestName: '' });
  const [fb, setFb] = useState({ rating: 0, comment: '', showPublicly: false });
  const [reviewUrl, setReviewUrl] = useState(null);
  const [rated, setRated] = useState(false);
  const [ratingBusy, setRatingBusy] = useState(false);

  useEffect(() => {
    api.guestRoom(token).then(setInfo).catch((e) => setLoadErr(e.message));
  }, [token]);

  if (loadErr) {
    return (
      <main className="guest">
        <div className="guest-state">
          <h1>We could not open this room</h1>
          <p className="error">{loadErr}</p>
          <p>Please scan the QR code in your room again, or ask the front desk for help.</p>
        </div>
      </main>
    );
  }

  if (!info) {
    return (
      <main className="guest">
        <div className="guest-state" role="status">
          <span className="guest-spinner" aria-hidden="true" />
          <p>Loading your room…</p>
        </div>
      </main>
    );
  }

  const sendReq = async (e) => {
    e.preventDefault();
    setErr('');
    setSent('');
    setSending(true);
    try {
      await api.guestRequest(token, req);
      setReq({ ...req, message: '' });
      setSent('Sent. Our team has been told and will be with you soon.');
    } catch (x) {
      setErr(x.message);
    } finally {
      setSending(false);
    }
  };

  const sendFb = async (e) => {
    e.preventDefault();
    setErr('');
    setRatingBusy(true);
    try {
      const r = await api.guestFeedback(token, { ...fb, guestName: req.guestName });
      setReviewUrl(r.googleReviewUrl);
      setRated(true);
    } catch (x) {
      setErr(x.message);
    } finally {
      setRatingBusy(false);
    }
  };

  const pickQuick = (text) => setReq({ ...req, message: text });

  return (
    <main className="guest">
      <header className="guest-hero">
        <span className="guest-room">Room {info.roomNumber}</span>
        <h1>{info.hotelName}</h1>
        <p>How can we make your stay better?</p>
      </header>

      <div className="guest-body">
        {/* ---------- Request ---------- */}
        <form className="card" onSubmit={sendReq}>
          <h2>Ask for something</h2>

          <div className="seg" role="group" aria-label="Type of request">
            <button
              type="button"
              aria-pressed={req.type === 'service'}
              className={req.type === 'service' ? 'on' : ''}
              onClick={() => setReq({ ...req, type: 'service' })}
            >
              I need something
            </button>
            <button
              type="button"
              aria-pressed={req.type === 'issue'}
              className={req.type === 'issue' ? 'on' : ''}
              onClick={() => setReq({ ...req, type: 'issue' })}
            >
              Something is wrong
            </button>
          </div>

          <div className="chips">
            {QUICK[req.type].map((q) => (
              <button type="button" key={q} onClick={() => pickQuick(q)}>
                {q}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            maxLength={500}
            placeholder={
              req.type === 'issue'
                ? 'For example: the air conditioner is not cooling'
                : 'For example: two extra towels, please'
            }
            value={req.message}
            onChange={(e) => setReq({ ...req, message: e.target.value })}
            aria-label="Your message"
            required
          />
          <small className="count">{req.message.length}/500</small>

          <input
            placeholder="Your name (optional)"
            value={req.guestName}
            onChange={(e) => setReq({ ...req, guestName: e.target.value })}
            autoComplete="name"
          />

          <button className="btn" disabled={sending}>
            {sending ? 'Sending…' : 'Send to staff'}
          </button>
          {sent && (
            <p className="ok" role="status">
              {sent}
            </p>
          )}
        </form>

        {/* ---------- Rating ---------- */}
        <form className="card" onSubmit={sendFb}>
          <h2>Rate your stay so far</h2>
          {rated ? (
            <>
              <p className="ok" role="status">
                Thank you. {fb.rating <= 3 && 'A manager has been alerted and will follow up.'}
              </p>
              {reviewUrl && (
                <a className="btn solid" href={reviewUrl} target="_blank" rel="noreferrer">
                  Share your review on Google
                </a>
              )}
            </>
          ) : (
            <>
              <div className="stars" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    role="radio"
                    aria-checked={fb.rating === n}
                    aria-label={`${n} stars`}
                    className={fb.rating >= n ? 'on' : ''}
                    onClick={() => setFb({ ...fb, rating: n })}
                  >
                    ★
                  </button>
                ))}
              </div>
              <p className="stars-label" aria-live="polite">
                {RATING_LABELS[fb.rating] || 'Tap a star'}
              </p>

              <textarea
                rows={3}
                placeholder="Anything we should know?"
                value={fb.comment}
                onChange={(e) => setFb({ ...fb, comment: e.target.value })}
                aria-label="Comment"
              />
              <label className="check">
                <input
                  type="checkbox"
                  checked={fb.showPublicly}
                  onChange={(e) => setFb({ ...fb, showPublicly: e.target.checked })}
                />
                Show my comment on the hotel page
              </label>
              <button className="btn" disabled={!fb.rating || ratingBusy}>
                {ratingBusy ? 'Sending…' : 'Send rating'}
              </button>
            </>
          )}
        </form>

        {err && (
          <p className="error" role="alert">
            {err}
          </p>
        )}
      </div>
    </main>
  );
}