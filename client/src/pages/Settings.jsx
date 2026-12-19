import { useState } from 'react';
import { api, setToken } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import AppLayout from '../components/AppLayout.jsx';
import Notice from '../components/Notice.jsx';
import StorageMeter from '../components/StorageMeter.jsx';
import TextField from '../components/TextField.jsx';

const card = 'rounded-xl border border-slate-200 bg-white p-5';

// Same rules as the backend, so people get instant feedback
const validate = ({ current, next, confirm }) => {
  const errors = {};
  if (!current) errors.current = 'Enter your current password';
  if (next.length < 8 || next.length > 72) errors.next = 'New password must be between 8 and 72 characters';
  else if (next === current) errors.next = 'New password must be different from the current one';
  if (confirm !== next) errors.confirm = 'Passwords do not match';
  return errors;
};

export default function Settings() {
  const { user } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice(null);
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      const data = await api.patch('/auth/password', { currentPassword: form.current, newPassword: form.next });
      setToken(data.token); // a fresh login token, so you stay logged in on this device
      setForm({ current: '', next: '', confirm: '' });
      setNotice({ type: 'success', text: 'Password changed. You were logged out on all your other devices.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppLayout>
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>

        <section aria-labelledby="storage-title" className={card}>
          <h2 id="storage-title" className="mb-4 text-base font-semibold text-slate-900">Storage</h2>
          <StorageMeter variant="full" />
          <p className="mt-4 text-xs text-slate-500">Only the files you uploaded count. Files shared with you do not use your space.</p>
        </section>

        <section aria-labelledby="account-title" className={card}>
          <h2 id="account-title" className="mb-4 text-base font-semibold text-slate-900">Account</h2>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Name</dt>
              <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Email</dt>
              <dd className="mt-0.5 break-all text-sm font-medium text-slate-900">{user.email}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="password-title" className={card}>
          <h2 id="password-title" className="text-base font-semibold text-slate-900">Change password</h2>
          <p className="mb-4 mt-1 text-sm text-slate-500">After you change it, every other device where you are logged in is logged out.</p>
          <Notice notice={notice} onDismiss={() => setNotice(null)} />
          <form onSubmit={handleSubmit} noValidate className="max-w-sm space-y-4">
            <TextField label="Current password" type="password" autoComplete="current-password" value={form.current} onChange={update('current')} error={errors.current} />
            <TextField label="New password" type="password" autoComplete="new-password" value={form.next} onChange={update('next')} error={errors.next} />
            <TextField label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} onChange={update('confirm')} error={errors.confirm} />
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Change password'}
            </button>
          </form>
        </section>
      </main>
    </AppLayout>
  );
}
