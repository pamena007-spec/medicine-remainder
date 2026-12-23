import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const fields = [
  ['name', 'Full Name', 'text'],
  ['email', 'Email', 'email'],
  ['password', 'Password', 'password'],
  ['confirm', 'Confirm password', 'password']
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim())) return setError('All fields are required');
    if (form.password.length < 6) return setError('Password needs at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      await api('/auth/register', 'POST', form);
      navigate('/login', { state: { message: 'Account created. Please log in.' } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <form className="card" onSubmit={submit}>
        <h1>Create your account</h1>
        {error && <p className="error">{error}</p>}
        {fields.map(([key, label, type]) => (
          <label key={key}>{label}
            <input type={type} required value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <button className="btn" disabled={busy}>{busy ? 'Registering…' : 'Register'}</button>
        <p>Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
