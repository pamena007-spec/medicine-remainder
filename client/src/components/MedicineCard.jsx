import { Link } from 'react-router-dom';
import { localDate } from '../api.js';

const DUE_MINUTES = 60; // a dose stays "Due Now" this long, then becomes "Missed"

export function getLabel(medicine, now) {
  if (medicine.status === 'Taken') return 'Taken';
  const day = medicine.date.slice(0, 10);
  const due = new Date(`${day}T${medicine.time}`); // read as local time
  if (due > now) return 'Upcoming';
  const recent = now - due < DUE_MINUTES * 60000;
  return day === localDate(now) && recent ? 'Due Now' : 'Missed';
}

export default function MedicineCard({ medicine, now, onToggle, onDelete }) {
  const label = getLabel(medicine, now);
  return (
    <article className={`card item ${label.toLowerCase().replace(' ', '-')}`}>
      <div className="row">
        <h3>{medicine.medicineName}</h3>
        <span className="badge">{label}</span>
      </div>
      <p>Dosage: {medicine.dosage}</p>
      <p className="muted">{medicine.date.slice(0, 10)} at {medicine.time}</p>
      {medicine.notes && <p className="muted">Notes: {medicine.notes}</p>}
      <p>Status: {medicine.status}</p>
      <div className="actions">
        <button className="btn" onClick={() => onToggle(medicine)}>
          {medicine.status === 'Taken' ? 'Mark as Pending' : 'Mark as Taken'}
        </button>
        <Link className="btn light" to={`/medicines/${medicine._id}/edit`}>Edit</Link>
        <button className="btn danger" onClick={() => onDelete(medicine)}>Delete</button>
      </div>
    </article>
  );
}
