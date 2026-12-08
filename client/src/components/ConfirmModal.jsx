import { useState } from 'react';
import Modal, { cancelButton, dangerButton } from './Modal.jsx';

export default function ConfirmModal({ title, message, confirmLabel, onConfirm, onClose }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-slate-600">{message}</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
        <button type="button" onClick={handleConfirm} disabled={busy} className={dangerButton}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
