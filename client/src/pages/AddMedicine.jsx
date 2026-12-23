import { useNavigate } from 'react-router-dom';
import { api, localDate } from '../api.js';
import MedicineForm from '../components/MedicineForm.jsx';

export default function AddMedicine() {
  const navigate = useNavigate();
  async function save(form) {
    await api('/medicines', 'POST', form);
    navigate('/', { state: { message: 'Medicine added' } });
  }
  const initial = { medicineName: '', dosage: '', date: localDate(), time: '09:00', notes: '' };
  return <MedicineForm title="Add Medicine" initial={initial} onSave={save} />;
}
