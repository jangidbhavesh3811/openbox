import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <Link to="/" aria-label="OpenBox home"><Logo /></Link>
      <div className="flex items-center gap-3 text-sm sm:gap-4">
        <span className="hidden text-slate-600 sm:inline">{user.name}</span>
        <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100">
          Log out
        </button>
      </div>
    </header>
  );
}
