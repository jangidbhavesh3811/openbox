import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Modal, { cancelButton, primaryButton } from './Modal.jsx';
import { FolderIcon } from './icons.jsx';

// Lets the user browse their folders and pick a destination.
// kind: 'file' or 'folder'.  item: { id, name }.  currentFolderId: where the item is now (null = top level)
export default function MoveModal({ kind, item, currentFolderId, onMove, onClose }) {
  const [browseId, setBrowseId] = useState(null); // the folder we are looking inside (null = top level)
  const [folders, setFolders] = useState([]);
  const [path, setPath] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api.get(browseId ? `/folders?parentId=${browseId}` : '/folders'),
      browseId ? api.get(`/folders/${browseId}`) : Promise.resolve({ path: [] }),
    ])
      .then(([f, p]) => {
        if (cancelled) return;
        setFolders(f.folders);
        setPath(p.path);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [browseId]);

  // A folder cannot be moved into itself, so it is not offered
  const choices = folders.filter((f) => !(kind === 'folder' && f.folder_id === item.id));
  const parentOfBrowse = path.length >= 2 ? path[path.length - 2].folder_id : null;
  const where = ['My files', ...path.map((f) => f.folder_name)].join(' / ');
  const sameLocation = browseId === currentFolderId;

  const handleMove = async () => {
    setBusy(true);
    setError('');
    try {
      await onMove(browseId);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={`Move “${item.name}”`} onClose={onClose}>
      <p className="text-sm text-slate-500">Destination:</p>
      <p className="mb-2 break-words text-sm font-medium text-slate-900">{where}</p>

      {browseId !== null && (
        <button type="button" onClick={() => setBrowseId(parentOfBrowse)} className="mb-2 text-sm text-indigo-600 hover:underline">
          ← Back
        </button>
      )}

      <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200">
        {loading ? (
          <p className="p-3 text-sm text-slate-500">Loading...</p>
        ) : choices.length === 0 ? (
          <p className="p-3 text-sm text-slate-500">No folders here</p>
        ) : (
          <ul>
            {choices.map((f) => (
              <li key={f.folder_id}>
                <button
                  type="button"
                  onClick={() => setBrowseId(f.folder_id)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50"
                >
                  <FolderIcon className="h-4 w-4 text-indigo-500" />
                  {f.folder_name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      {sameLocation && <p className="mt-2 text-xs text-slate-500">It is already in this location.</p>}

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
        <button type="button" onClick={handleMove} disabled={busy || sameLocation || loading} className={primaryButton}>
          {busy ? 'Moving...' : 'Move here'}
        </button>
      </div>
    </Modal>
  );
}
