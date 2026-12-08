import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function Guest() {
  const { token } = useParams();
  const [info, setInfo] = useState(null);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState('');
  const [req, setReq] = useState({ message: '', type: 'service', guestName: '' });
  const [fb, setFb] = useState({ rating: 0, comment: '', showPublicly: false });
  const [reviewUrl, setReviewUrl] = useState(null);
  const [rated, setRated] = useState(false);

  useEffect(() => { api.guestRoom(token).then(setInfo).catch((e) => setErr(e.message)); }, [token]);
  if (err) return <main className="guest"><p className="error">{err}</p></main>;
  if (!info) return <main className="guest"><p>Loading...</p></main>;

  const sendReq = async (e) => {
    e.preventDefault(); setErr('');
    try { await api.guestRequest(token, req); setReq({ ...req, message: '' }); setSent('Sent. Our team has been told and will be with you soon.'); }
    catch (x) { setErr(x.message); }
  };
  const sendFb = async (e) => {
    e.preventDefault(); setErr('');
    try { const r = await api.guestFeedback(token, { ...fb, guestName: req.guestName }); setReviewUrl(r.googleReviewUrl); setRated(true); }
    catch (x) { setErr(x.message); }
  };

  return (
    <main className="guest">
      <header><small>Room {info.roomNumber}</small><h1>{info.hotelName}</h1><p>How can we make your stay better?</p></header>

      <form className="card" onSubmit={sendReq}>
        <h2>Ask for something</h2>
        <div className="seg">
          <button type="button" className={req.type === 'service' ? 'on' : ''} onClick={() => setReq({ ...req, type: 'service' })}>I need something</button>
          <button type="button" className={req.type === 'issue' ? 'on' : ''} onClick={() => setReq({ ...req, type: 'issue' })}>Something is wrong</button>
        </div>
        <textarea rows={3} maxLength={500} placeholder={req.type === 'issue' ? 'For example: the air conditioner is not cooling' : 'For example: two extra towels, please'}
          value={req.message} onChange={(e) => setReq({ ...req, message: e.target.value })} required />
        <input placeholder="Your name (optional)" value={req.guestName} onChange={(e) => setReq({ ...req, guestName: e.target.value })} />
        <button className="btn">Send to staff</button>
        {sent && <p className="ok" role="status">{sent}</p>}
      </form>

      <form className="card" onSubmit={sendFb}>
        <h2>Rate your stay so far</h2>
        {rated ? (
          <>
            <p className="ok" role="status">Thank you. {fb.rating <= 3 && 'A manager has been alerted and will follow up.'}</p>
            {reviewUrl && <a className="btn solid" href={reviewUrl} target="_blank" rel="noreferrer">Share your review on Google</a>}
          </>
        ) : (
          <>
            <div className="stars" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} role="radio" aria-checked={fb.rating === n} aria-label={`${n} stars`}
                  className={fb.rating >= n ? 'on' : ''} onClick={() => setFb({ ...fb, rating: n })}>★</button>
              ))}
            </div>
            <textarea rows={3} placeholder="Anything we should know?" value={fb.comment} onChange={(e) => setFb({ ...fb, comment: e.target.value })} />
            <label className="check"><input type="checkbox" checked={fb.showPublicly} onChange={(e) => setFb({ ...fb, showPublicly: e.target.checked })} /> Show my comment on the hotel page</label>
            <button className="btn" disabled={!fb.rating}>Send rating</button>
          </>
        )}
      </form>
      {err && <p className="error" role="alert">{err}</p>}
    </main>
  );
}
