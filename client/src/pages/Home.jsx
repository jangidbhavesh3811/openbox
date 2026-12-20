import { useAuth } from '../context/AuthContext.jsx';
import Dashboard from './Dashboard.jsx';
import Landing from './Landing.jsx';

// The address "/" : the file browser for logged-in people, the landing page for everyone else
export default function Home() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading...</p>;
  return user ? <Dashboard /> : <Landing />;
}
