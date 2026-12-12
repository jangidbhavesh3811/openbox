import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Modal, { cancelButton, primaryButton } from './Modal.jsx';
import { previewInfo, MAX_TEXT_BYTES } from '../utils/preview.js';

// Shows a file inside the app: image, PDF, video, audio or text.
// path: where to fetch the bytes from.  onDownload: optional, shows a Download button when given.
export default function PreviewModal({ name, mimeType, path, onDownload, onClose }) {
  const info = previewInfo(name, mimeType);
  const [state, setState] = useState({ status: 'loading' });
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!info) {
      setState({ status: 'error', error: 'This file type cannot be previewed. Download it to open it.' });
      return undefined;
    }
    let cancelled = false;
    let objectUrl = null;

    api.fetchBlob(path)
      .then(async (blob) => {
        if (cancelled) return;
        if (info.kind === 'text') {
          const text = await blob.slice(0, MAX_TEXT_BYTES).text();
          if (!cancelled) setState({ status: 'ready', text, truncated: blob.size > MAX_TEXT_BYTES });
          return;
        }
        // Re-label the bytes with the safe type we chose, never the one the file claims
        objectUrl = URL.createObjectURL(blob.slice(0, blob.size, info.type));
        setState({ status: 'ready', url: objectUrl });
      })
      .catch((err) => { if (!cancelled) setState({ status: 'error', error: err.message }); });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const handleDownload = async () => {
    setActionError('');
    try {
      await onDownload();
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <Modal title={name} onClose={onClose} size="xl">
      <div className="max-h-[70vh] min-h-32 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-2">
        {state.status === 'loading' && <p className="p-6 text-center text-sm text-slate-500">Loading preview...</p>}
        {state.status === 'error' && <p role="alert" className="p-6 text-center text-sm text-red-600">{state.error}</p>}

        {state.status === 'ready' && info.kind === 'image' && (
          <img src={state.url} alt={name} className="mx-auto max-h-[66vh] max-w-full object-contain" />
        )}
        {state.status === 'ready' && info.kind === 'pdf' && (
          <>
            <iframe title={`Preview of ${name}`} src={state.url} className="h-[62vh] w-full rounded bg-white" />
            <p className="mt-2 text-center text-xs text-slate-500">
              Not showing?{' '}
              <a href={state.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">Open in a new tab</a>
            </p>
          </>
        )}
        {state.status === 'ready' && info.kind === 'video' && (
          <video controls src={state.url} aria-label={name} className="mx-auto max-h-[66vh] max-w-full" />
        )}
        {state.status === 'ready' && info.kind === 'audio' && (
          <audio controls src={state.url} aria-label={name} className="mx-auto my-6 w-full max-w-md" />
        )}
        {state.status === 'ready' && info.kind === 'text' && (
          <>
            <pre className="whitespace-pre-wrap break-words p-2 text-xs text-slate-800">{state.text}</pre>
            {state.truncated && (
              <p className="p-2 text-xs text-slate-500">Showing the first {MAX_TEXT_BYTES / 1024} KB. Download the file to see all of it.</p>
            )}
          </>
        )}
      </div>

      {actionError && <p role="alert" className="mt-2 text-sm text-red-600">{actionError}</p>}

      <div className="mt-4 flex justify-end gap-2">
        {onDownload && <button type="button" onClick={handleDownload} className={cancelButton}>Download</button>}
        <button type="button" onClick={onClose} className={primaryButton}>Close</button>
      </div>
    </Modal>
  );
}
