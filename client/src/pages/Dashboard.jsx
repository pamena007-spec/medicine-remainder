import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, localDate } from '../api.js';
import MedicineCard from '../components/MedicineCard.jsx';

export default function Dashboard() {
  const [medicines, setMedicines] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());
  const { state } = useLocation();

  async function load() {
    try {
      setMedicines(await api('/medicines'));
      setError('');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    const timer = setInterval(() => setNow(new Date()), 60000); // refresh labels every minute
    return () => clearInterval(timer);
  }, []);

  async function change(request) {
    try {
      await request();
      setNow(new Date());
      await load();
    } catch (err) {
      setError(err.message);
    }
  }
  const toggle = (m) => change(() =>
    api(`/medicines/${m._id}/status`, 'PATCH', { status: m.status === 'Taken' ? 'Pending' : 'Taken' }));
  const remove = (m) => {
    if (window.confirm(`Delete ${m.medicineName}?`)) change(() => api(`/medicines/${m._id}`, 'DELETE'));
  };

  const todayDate = localDate(now);
  const today = medicines.filter((m) => m.date.slice(0, 10) === todayDate);
  const others = medicines.filter((m) => m.date.slice(0, 10) !== todayDate);
  const taken = today.filter((m) => m.status === 'Taken').length;
  const stats = [['Scheduled today', today.length], ['Pending', today.length - taken], ['Taken', taken]];
  const cards = (list) => (
    <div className="grid">
      {list.map((m) => (
        <MedicineCard key={m._id} medicine={m} now={now} onToggle={toggle} onDelete={remove} />
      ))}
    </div>
  );

  return (
    <>
      <header className="hero">
        <div>
          <h1>Hello, {localStorage.getItem('name')}</h1>
          <p>{now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <Link className="btn light" to="/medicines/new">Add Medicine</Link>
      </header>
      {state?.message && <p className="success">{state.message}</p>}
      {error && <p className="error">{error}</p>}
      <section className="stats">
        {stats.map(([label, value]) => (
          <div className="card" key={label}><strong>{value}</strong>{label}</div>
        ))}
      </section>
      <h2>Today’s medicines</h2>
      {loading ? <p>Loading…</p> : today.length ? cards(today) : <p className="card">No medicines scheduled today. Add a sample one to begin.</p>}
      {others.length > 0 && <><h2>Other days</h2>{cards(others)}</>}
      <p className="muted note">Educational project with sample data. Not a medical tool.</p>
    </>
  );
}
