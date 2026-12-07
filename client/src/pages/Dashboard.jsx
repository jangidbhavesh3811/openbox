import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';

// Placeholder: the real file browser is built in the next step
export default function Dashboard() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <span className="text-slate-600">{user.name}</span>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100">
            Log out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user.name}</h1>
        <p className="mt-2 text-slate-500">You are logged in. Your files and folders will appear here in the next step.</p>
      </main>
    </div>
  );
}
