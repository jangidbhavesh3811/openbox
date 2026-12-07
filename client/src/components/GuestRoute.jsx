import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Login and register pages: a logged-in user is sent straight to the dashboard.
export default function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading...</p>;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
