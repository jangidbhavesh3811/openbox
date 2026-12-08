import { useEffect, useId, useRef, useState } from 'react';
import Modal, { cancelButton, primaryButton } from './Modal.jsx';

// Asks for one piece of text (a folder name, a new file name...).
// onSubmit may throw: the message is shown inside the box and the box stays open.
export default function PromptModal({ title, label, initialValue = '', submitLabel, onSubmit, onClose }) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const id = useId();

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a name');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(trimmed);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
        <input
          id={id}
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={255}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" disabled={busy} className={primaryButton}>{busy ? 'Please wait...' : submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}
