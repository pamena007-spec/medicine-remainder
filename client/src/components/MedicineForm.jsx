import { useState } from 'react';
import { Link } from 'react-router-dom';

const fields = [
  ['medicineName', 'Medicine Name', 'text'],
  ['dosage', 'Dosage', 'text'],
  ['date', 'Date', 'date'],
  ['time', 'Time', 'time'],
  ['notes', 'Notes (optional)', 'text']
];

export default function MedicineForm({ title, initial, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (['medicineName', 'dosage', 'date', 'time'].some((k) => !form[k].trim()))
      return setError('Fill in medicine name, dosage, date and time');
    setBusy(true);
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h1>{title}</h1>
      {error && <p className="error">{error}</p>}
      {fields.map(([key, label, type]) => (
        <label key={key}>{label}
          <input type={type} required={key !== 'notes'} value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </label>
      ))}
      <div className="actions">
        <button className="btn" disabled={busy}>Save Medicine</button>
        <Link className="btn light" to="/">Cancel</Link>
      </div>
    </form>
  );
}
