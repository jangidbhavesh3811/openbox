import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Pages inside this wrapper need a logged-in user. Everyone else is sent to /login.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading...</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
