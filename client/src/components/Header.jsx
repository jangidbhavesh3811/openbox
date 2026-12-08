import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

const linkClass = (active) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`;

export default function Header() {
  const { user, logout } = useAuth();
  const onShared = useLocation().pathname.startsWith('/shared');
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <div className="flex items-center gap-4 sm:gap-6">
        <Link to="/" aria-label="OpenBox home"><Logo /></Link>
        <nav aria-label="Main" className="flex gap-1">
          <Link to="/" aria-current={onShared ? undefined : 'page'} className={linkClass(!onShared)}>My files</Link>
          <Link to="/shared" aria-current={onShared ? 'page' : undefined} className={linkClass(onShared)}>Shared with me</Link>
        </nav>
      </div>
      <div className="flex items-center gap-3 text-sm sm:gap-4">
        <span className="hidden text-slate-600 sm:inline">{user.name}</span>
        <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100">
          Log out
        </button>
      </div>
    </header>
  );
}
