import { useCallback, useEffect, useId, useState } from 'react';
import { api } from '../api/client.js';
import Modal, { cancelButton, primaryButton } from './Modal.jsx';
import { PERMISSIONS } from '../utils/permissions.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const selectClass = 'rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';

// Share one file with other OpenBox users, and manage who already has access.
// file: { id, name }
export default function ShareModal({ file, onClose }) {
  const [shares, setShares] = useState(null); // null while loading
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const emailId = useId();
  const permId = useId();

  const loadShares = useCallback(async () => {
    const data = await api.get(`/shares/sent?fileId=${file.id}`);
    setShares(data.shares);
  }, [file.id]);

  useEffect(() => {
    loadShares().catch((err) => { setShares([]); setError(err.message); });
  }, [loadShares]);

  // Runs one action, then reloads the list; any error is shown inside the box
  const run = async (action, successText = '') => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await action();
      await loadShares();
      setMessage(successText);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    const target = email.trim();
    if (!EMAIL_PATTERN.test(target)) {
      setError('Enter a valid email address');
      setMessage('');
      return;
    }
    await run(async () => {
      await api.post('/shares', { fileId: file.id, email: target, permission });
      setEmail('');
    }, `Shared with ${target}`);
  };

  return (
    <Modal title={`Share “${file.name}”`} onClose={onClose}>
      <form onSubmit={handleShare} noValidate className="space-y-3">
        <div>
          <label htmlFor={emailId} className="mb-1 block text-sm font-medium text-slate-700">Email of the person</label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="friend@example.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <div>
          <label htmlFor={permId} className="mb-1 block text-sm font-medium text-slate-700">Permission</label>
          <select id={permId} value={permission} onChange={(e) => setPermission(e.target.value)} className={`${selectClass} w-full`}>
            {PERMISSIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <p className="mt-1 text-xs text-slate-500">View: see the file in their list. Download: also download it. Edit: also rename it.</p>
        </div>
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>Share</button>
      </form>

      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="mt-3 text-sm text-green-700">{message}</p>}

      <h3 className="mt-5 text-sm font-semibold text-slate-900">People with access</h3>
      {shares === null ? (
        <p className="mt-2 text-sm text-slate-500">Loading...</p>
      ) : shares.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">Not shared with anyone yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
          {shares.map((s) => (
            <li key={s.share_id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{s.recipient_name}</p>
                <p className="truncate text-xs text-slate-500">{s.recipient_email}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Permission for ${s.recipient_email}`}
                  value={s.permission}
                  disabled={busy}
                  onChange={(e) => run(() => api.patch(`/shares/${s.share_id}`, { permission: e.target.value }))}
                  className={selectClass}
                >
                  {PERMISSIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`Remove access for ${s.recipient_email}`}
                  onClick={() => run(() => api.delete(`/shares/${s.share_id}`))}
                  className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex justify-end">
        <button type="button" onClick={onClose} className={cancelButton}>Close</button>
      </div>
    </Modal>
  );
}
