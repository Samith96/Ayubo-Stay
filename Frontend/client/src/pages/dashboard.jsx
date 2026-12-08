import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import './Dashboard.css';

const TABS = ['Requests', 'Rooms and QR codes', 'Feedback', 'Settings'];

// ---------- Hardcoded demo data ----------
const START_REQUESTS = [
  { id: 1, room: '204', type: 'Towels', message: 'Could we get two extra bath towels?', time: '2 min ago', resolved: false },
  { id: 2, room: '305', type: 'Air conditioning', message: 'The AC is loud and not cooling the room.', time: '9 min ago', resolved: false },
  { id: 3, room: '101', type: 'Housekeeping', message: 'Please skip cleaning today, we are sleeping in.', time: '25 min ago', resolved: true },
];

// Arrives a few seconds after the page loads, to show how live requests will look
const INCOMING = { id: 4, room: '412', type: 'Room service', message: 'Could we have a pot of tea sent up?', time: 'just now', resolved: false, isNew: true };

const FEEDBACK = [
  { id: 1, room: '101', rating: 5, comment: 'Lovely room and the staff were so quick to help.', time: 'Today' },
  { id: 2, room: '204', rating: 4, comment: 'Great view. Hot water took a while in the morning.', time: 'Yesterday' },
  { id: 3, room: '305', rating: 2, comment: 'Noisy air conditioning kept us up.', time: 'Yesterday' },
];

export default function Dashboard() {
  const nav = useNavigate();
  const [tab, setTab] = useState(TABS[0]);
  const [filter, setFilter] = useState('active');
  const [requests, setRequests] = useState(START_REQUESTS);
  const [rooms, setRooms] = useState(['101', '204', '305', '412']);
  const [newRoom, setNewRoom] = useState('');
  const [hotel, setHotel] = useState({ name: 'Ayubo Beach Resort', city: 'Galle' });
  const [saved, setSaved] = useState(false);

  // Simulate a new guest request arriving
  useEffect(() => {
    const t = setTimeout(() => setRequests((r) => [INCOMING, ...r]), 8000);
    return () => clearTimeout(t);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    nav('/login');
  };

  const resolve = (id) =>
    setRequests((r) => r.map((x) => (x.id === id ? { ...x, resolved: true, isNew: false } : x)));

  const addRoom = (e) => {
    e.preventDefault();
    const value = newRoom.trim();
    if (!value || rooms.includes(value)) return;
    setRooms([...rooms, value]);
    setNewRoom('');
  };

  const saveSettings = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const active = requests.filter((r) => !r.resolved);
  const resolved = requests.filter((r) => r.resolved);
  const shown = filter === 'active' ? active : resolved;
  const average = (FEEDBACK.reduce((s, f) => s + f.rating, 0) / FEEDBACK.length).toFixed(1);

  return (
    <div className="dash">
      <header className="dash-top">
        <div>
          <h1>StayBoost</h1>
          <p className="dash-hotel">{hotel.name}, {hotel.city}</p>
        </div>
        <div className="dash-top-right">
          <span className="dash-live"><i /> Live</span>
          <button className="link" onClick={logout}>Log out</button>
        </div>
      </header>

      <nav className="dash-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? 'on' : ''}
            onClick={() => setTab(t)}
          >
            {t}
            {t === 'Requests' && active.length > 0 && <span className="dash-count">{active.length}</span>}
          </button>
        ))}
      </nav>

      <section className="dash-panel" key={tab}>
        {/* ---------- Requests ---------- */}
        {tab === 'Requests' && (
          <>
            <div className="dash-filters">
              <button className={filter === 'active' ? 'on' : ''} onClick={() => setFilter('active')}>
                Active ({active.length})
              </button>
              <button className={filter === 'resolved' ? 'on' : ''} onClick={() => setFilter('resolved')}>
                Resolved ({resolved.length})
              </button>
            </div>

            {shown.length === 0 ? (
              <p className="dash-empty">
                {filter === 'active'
                  ? 'No open requests. New ones appear here within seconds.'
                  : 'Nothing resolved yet.'}
              </p>
            ) : (
              <ul className="dash-list">
                {shown.map((r) => (
                  <li key={r.id} className={`dash-request ${r.isNew ? 'is-new' : ''} ${r.resolved ? 'is-done' : ''}`}>
                    <div className="dash-room">
                      <small>Room</small>
                      {r.room}
                    </div>
                    <div className="dash-body">
                      <p className="dash-type">{r.type}</p>
                      <p>{r.message}</p>
                      <small>{r.time}</small>
                    </div>
                    {!r.resolved && (
                      <button className="btn" onClick={() => resolve(r.id)}>Mark resolved</button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {/* ---------- Rooms and QR codes ---------- */}
        {tab === 'Rooms and QR codes' && (
          <>
            <form className="dash-inline" onSubmit={addRoom}>
              <input
                placeholder="New room number, e.g. 501"
                value={newRoom}
                onChange={(e) => setNewRoom(e.target.value)}
                aria-label="New room number"
              />
              <button className="btn">Add room</button>
            </form>

            <ul className="dash-rooms">
              {rooms.map((room) => (
                <li key={room} className="card dash-qr">
                  <div className="dash-qr-box">
                    <QRCodeSVG
                      value={`${window.location.origin}/guest?room=${room}`}
                      size={132}
                      bgColor="#f3fbf7"
                      fgColor="#0e1b17"
                      level="M"
                    />
                  </div>
                  <strong>Room {room}</strong>
                  <small>/guest?room={room}</small>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* ---------- Feedback ---------- */}
        {tab === 'Feedback' && (
          <>
            <div className="card dash-summary">
              <span className="dash-avg">{average}</span>
              <span>average from {FEEDBACK.length} guest reviews</span>
            </div>
            <ul className="dash-list">
              {FEEDBACK.map((f) => (
                <li key={f.id} className="card dash-feedback">
                  <div className="dash-stars" aria-label={`${f.rating} out of 5`}>
                    {'★'.repeat(f.rating)}
                    <span>{'★'.repeat(5 - f.rating)}</span>
                  </div>
                  <p>{f.comment}</p>
                  <small>Room {f.room} · {f.time}</small>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* ---------- Settings ---------- */}
        {tab === 'Settings' && (
          <form className="card dash-settings" onSubmit={saveSettings}>
            <label>
              Hotel name
              <input value={hotel.name} onChange={(e) => setHotel({ ...hotel, name: e.target.value })} />
            </label>
            <label>
              City
              <input value={hotel.city} onChange={(e) => setHotel({ ...hotel, city: e.target.value })} />
            </label>
            <button className="btn">Save changes</button>
            {saved && <p className="dash-saved" role="status">Changes saved</p>}
          </form>
        )}
      </section>
    </div>
  );
}