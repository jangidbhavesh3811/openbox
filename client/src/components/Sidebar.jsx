import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import StorageMeter from './StorageMeter.jsx';
import { FolderIcon, UsersIcon, SettingsIcon, CloseIcon } from './icons.jsx';

const ITEMS = [
  { label: 'My files', to: '/', Icon: FolderIcon, isActive: (p) => p === '/' || p.startsWith('/folder') },
  { label: 'Shared with me', to: '/shared', Icon: UsersIcon, isActive: (p) => p.startsWith('/shared') },
  { label: 'Settings', to: '/settings', Icon: SettingsIcon, isActive: (p) => p.startsWith('/settings') },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <aside
      aria-label="Sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform md:sticky md:top-0 md:h-screen md:shrink-0 md:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <Link to="/" aria-label="OpenBox home" onClick={onClose}><Logo className="text-lg" /></Link>
        <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 md:hidden">
          <CloseIcon />
        </button>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-1 px-3 py-2">
        {ITEMS.map(({ label, to, Icon, isActive }) => {
          const active = isActive(pathname);
          return (
            <Link
              key={to}
              to={to}
              onClick={onClose}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 px-5 py-4">
        <StorageMeter />
      </div>

      <div className="border-t border-slate-200 px-5 py-4">
        <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
        <p className="truncate text-xs text-slate-500">{user.email}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
