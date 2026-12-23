import { Navigate, Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';

export default function ProtectedRoute() {
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />;
  return (
    <>
      <Navbar />
      <main className="container"><Outlet /></main>
    </>
  );
}
