import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function Hotel() {
  const { slug } = useParams();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.publicHotel(slug).then(setD).catch((e) => setErr(e.message)); }, [slug]);
  if (err) return <main className="wrap"><p className="error">{err}</p></main>;
  if (!d) return <main className="wrap"><p>Loading...</p></main>;
  return (
    <main className="wrap pub">
      <h1>{d.hotel.name}</h1>
      <p className="city">{d.hotel.city}</p>
      <p>{d.hotel.description}</p>
      <div className="score">
        <b>{d.avgRating ?? 'New'}</b>
        <span>{d.ratingCount ? `from ${d.ratingCount} verified guest ratings` : 'No ratings yet'}</span>
      </div>
      <h2>What guests say</h2>
      {d.reviews.length === 0 && <p className="empty">No public comments yet.</p>}
      {d.reviews.map((r) => (
        <blockquote key={r._id} className="card"><b>{r.rating}/5</b> <p>{r.comment}</p><footer>{r.guestName || 'Guest'}</footer></blockquote>
      ))}
    </main>
  );
}
