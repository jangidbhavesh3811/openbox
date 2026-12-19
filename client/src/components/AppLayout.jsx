import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Logo from './Logo.jsx';
import { MenuIcon } from './icons.jsx';

// Wraps every page after login: sidebar on the left, the page on the right
export default function AppLayout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {/* top bar, phones only */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-1 text-slate-600 hover:bg-slate-100">
          <MenuIcon />
        </button>
        <Logo />
      </div>

      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 md:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}
      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
