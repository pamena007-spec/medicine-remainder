import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import MedicineForm from '../components/MedicineForm.jsx';

export default function EditMedicine() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/medicines/${id}`)
      .then((m) => setInitial({ medicineName: m.medicineName, dosage: m.dosage, date: m.date.slice(0, 10), time: m.time, notes: m.notes || '' }))
      .catch((err) => setError(err.message));
  }, [id]);

  async function save(form) {
    await api(`/medicines/${id}`, 'PUT', form);
    navigate('/', { state: { message: 'Medicine updated' } });
  }

  if (error) return <p className="error">{error}</p>;
  if (!initial) return <p>Loading…</p>;
  return <MedicineForm key={id} title="Edit Medicine" initial={initial} onSave={save} />;
}
