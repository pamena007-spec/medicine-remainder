import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };
  return (
    <nav className="navbar">
      <Link to="/" className="brand">Medicine Reminder</Link>
      <button className="btn light" onClick={logout}>Log out</button>
    </nav>
  );
}
