import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import AppLayout from '../components/AppLayout.jsx';
import Breadcrumb from '../components/Breadcrumb.jsx';
import PromptModal from '../components/PromptModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import MoveModal from '../components/MoveModal.jsx';
import ShareModal from '../components/ShareModal.jsx';
import PreviewModal from '../components/PreviewModal.jsx';
import { previewInfo } from '../utils/preview.js';
import { FolderIcon, FileIcon } from '../components/icons.jsx';
import { formatSize, formatDate } from '../utils/format.js';
import { notifyStorageChanged } from '../hooks/useStorage.js';

const MAX_UPLOAD_MB = 10; // same limit as the backend (MAX_FILE_SIZE_MB)

const actionClass = 'rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900';

export default function Dashboard() {
  // The address decides which folder we are in:  /  = top level,  /folder/5  = folder 5
  const { folderId: folderParam } = useParams();
  const folderId = folderParam === undefined ? null : Number(folderParam);
  const invalidFolder = folderParam !== undefined && !(Number.isInteger(folderId) && folderId > 0);

  const [view, setView] = useState({ status: 'loading', folders: [], files: [], path: [], error: '' });
  const [dialog, setDialog] = useState(null); // which pop-up is open, if any
  const [notice, setNotice] = useState(null); // { type: 'error' | 'success', text }
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Loads everything shown on the page: subfolders, files and the breadcrumb path
  const load = useCallback(async () => {
    const [folderData, fileData, pathData] = await Promise.all([
      api.get(folderId ? `/folders?parentId=${folderId}` : '/folders'),
      api.get(folderId ? `/files?folderId=${folderId}` : '/files'),
      folderId ? api.get(`/folders/${folderId}`) : Promise.resolve({ path: [] }),
    ]);
    return { folders: folderData.folders, files: fileData.files, path: pathData.path };
  }, [folderId]);

  // Runs whenever we open a different folder
  useEffect(() => {
    if (invalidFolder) return undefined;
    let cancelled = false;
    setView((v) => ({ ...v, status: 'loading' }));
    setNotice(null);
    load()
      .then((data) => { if (!cancelled) setView({ status: 'ready', error: '', ...data }); })
      .catch((err) => {
        if (cancelled) return;
        const text = err.status === 404 ? 'This folder does not exist.' : err.message;
        setView({ status: 'error', folders: [], files: [], path: [], error: text });
      });
    return () => { cancelled = true; };
  }, [load, invalidFolder]);

  // Reloads the lists after a change (upload, rename, delete...) without a loading flash
  const refresh = async () => {
    try {
      const data = await load();
      setView({ status: 'ready', error: '', ...data });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  if (invalidFolder) return <Navigate to="/" replace />;

  // ----- actions -----
  const createFolder = async (name) => {
    await api.post('/folders', { folderName: name, parentFolderId: folderId });
    setDialog(null);
    await refresh();
  };

  const renameItem = async (kind, item, name) => {
    if (kind === 'folder') await api.patch(`/folders/${item.id}`, { folderName: name });
    else await api.patch(`/files/${item.id}`, { fileName: name });
    setDialog(null);
    await refresh();
  };

  const deleteItem = async (kind, item) => {
    await api.delete(kind === 'folder' ? `/folders/${item.id}` : `/files/${item.id}`);
    setDialog(null);
    await refresh();
    notifyStorageChanged();
  };

  const moveItem = async (kind, item, destinationId) => {
    if (kind === 'folder') await api.patch(`/folders/${item.id}/move`, { parentFolderId: destinationId });
    else await api.patch(`/files/${item.id}/move`, { folderId: destinationId });
    setDialog(null);
    await refresh();
  };

  const downloadFile = async (file) => {
    setNotice(null);
    try {
      await api.download(`/files/${file.file_id}/download`, file.file_name);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleUpload = async (event) => {
    const chosen = Array.from(event.target.files || []);
    event.target.value = ''; // so choosing the same file again works
    if (chosen.length === 0) return;

    setNotice(null);
    setUploading(true);
    const problems = [];
    let done = 0;
    for (const file of chosen) {
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        problems.push(`${file.name} is larger than ${MAX_UPLOAD_MB} MB`);
        continue;
      }
      const form = new FormData();
      if (folderId) form.append('folderId', String(folderId));
      form.append('file', file);
      try {
        await api.post('/files/upload', form);
        done += 1;
      } catch (err) {
        problems.push(`${file.name}: ${err.message}`);
      }
    }
    setUploading(false);
    if (done > 0) {
      await refresh();
      notifyStorageChanged();
    }
    if (problems.length > 0) setNotice({ type: 'error', text: problems.join(' • ') });
    else setNotice({ type: 'success', text: `Uploaded ${done} file${done === 1 ? '' : 's'}` });
  };

  // ----- what is shown -----
  const { status, folders, files, path, error } = view;
  const isEmpty = folders.length === 0 && files.length === 0;

  return (
    <AppLayout>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb path={path} />
          <div className="flex gap-2">
            <button
              onClick={() => setDialog({ type: 'newFolder' })}
              disabled={status !== 'ready'}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
            >
              New folder
            </button>
            <button
              onClick={() => fileInputRef.current.click()}
              disabled={status !== 'ready' || uploading}
              className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
            <input ref={fileInputRef} type="file" multiple hidden aria-label="Upload files" onChange={handleUpload} />
          </div>
        </div>

        {notice && (
          <div
            role={notice.type === 'error' ? 'alert' : 'status'}
            className={`mb-4 flex items-start justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
              notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
            }`}
          >
            <span>{notice.text}</span>
            <button onClick={() => setNotice(null)} className="font-medium underline">Dismiss</button>
          </div>
        )}

        {status === 'loading' && <p className="py-16 text-center text-slate-500">Loading...</p>}

        {status === 'error' && (
          <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
            <p role="alert" className="text-slate-700">{error}</p>
            <Link to="/" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">Go to My files</Link>
          </div>
        )}

        {status === 'ready' && isEmpty && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">
            This folder is empty. Upload a file or create a folder to get started.
          </div>
        )}

        {status === 'ready' && !isEmpty && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Name</th>
                  <th className="hidden px-4 py-2 font-medium sm:table-cell">Size</th>
                  <th className="hidden px-4 py-2 font-medium md:table-cell">Modified</th>
                  <th className="px-4 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {folders.map((f) => {
                  const item = { id: f.folder_id, name: f.folder_name };
                  return (
                    <tr key={`folder-${f.folder_id}`} className="hover:bg-slate-50">
                      <td className="px-4 py-2">
                        <Link to={`/folder/${f.folder_id}`} className="flex items-center gap-2 font-medium text-slate-900 hover:text-indigo-600">
                          <FolderIcon className="h-5 w-5 shrink-0 text-indigo-500" />
                          <span className="break-all">{f.folder_name}</span>
                        </Link>
                      </td>
                      <td className="hidden px-4 py-2 text-slate-500 sm:table-cell">—</td>
                      <td className="hidden px-4 py-2 text-slate-500 md:table-cell">{formatDate(f.created_at)}</td>
                      <td className="whitespace-nowrap px-4 py-2 text-right">
                        <button className={actionClass} aria-label={`Rename ${f.folder_name}`} onClick={() => setDialog({ type: 'rename', kind: 'folder', item })}>Rename</button>
                        <button className={actionClass} aria-label={`Move ${f.folder_name}`} onClick={() => setDialog({ type: 'move', kind: 'folder', item })}>Move</button>
                        <button className={actionClass} aria-label={`Delete ${f.folder_name}`} onClick={() => setDialog({ type: 'delete', kind: 'folder', item })}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
                {files.map((f) => {
                  const item = { id: f.file_id, name: f.file_name };
                  return (
                    <tr key={`file-${f.file_id}`} className="hover:bg-slate-50">
                      <td className="px-4 py-2">
                        <span className="flex items-center gap-2 text-slate-900">
                          <FileIcon className="h-5 w-5 shrink-0 text-slate-400" />
                          <span className="break-all">{f.file_name}</span>
                        </span>
                      </td>
                      <td className="hidden px-4 py-2 text-slate-500 sm:table-cell">{formatSize(f.file_size)}</td>
                      <td className="hidden px-4 py-2 text-slate-500 md:table-cell">{formatDate(f.updated_at)}</td>
                      <td className="whitespace-nowrap px-4 py-2 text-right">
                        {previewInfo(f.file_name, f.mime_type) && (
                          <button className={actionClass} aria-label={`Preview ${f.file_name}`} onClick={() => setDialog({ type: 'preview', file: f })}>Preview</button>
                        )}
                        <button className={actionClass} aria-label={`Download ${f.file_name}`} onClick={() => downloadFile(f)}>Download</button>
                        <button className={actionClass} aria-label={`Share ${f.file_name}`} onClick={() => setDialog({ type: 'share', kind: 'file', item })}>Share</button>
                        <button className={actionClass} aria-label={`Rename ${f.file_name}`} onClick={() => setDialog({ type: 'rename', kind: 'file', item })}>Rename</button>
                        <button className={actionClass} aria-label={`Move ${f.file_name}`} onClick={() => setDialog({ type: 'move', kind: 'file', item })}>Move</button>
                        <button className={actionClass} aria-label={`Delete ${f.file_name}`} onClick={() => setDialog({ type: 'delete', kind: 'file', item })}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {dialog?.type === 'newFolder' && (
        <PromptModal title="New folder" label="Folder name" submitLabel="Create" onSubmit={createFolder} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === 'rename' && (
        <PromptModal
          title={`Rename ${dialog.kind}`}
          label="New name"
          initialValue={dialog.item.name}
          submitLabel="Rename"
          onSubmit={(name) => renameItem(dialog.kind, dialog.item, name)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmModal
          title={`Delete ${dialog.kind}`}
          message={
            dialog.kind === 'folder'
              ? `This will permanently delete the folder “${dialog.item.name}” and everything inside it.`
              : `This will permanently delete “${dialog.item.name}”.`
          }
          confirmLabel="Delete"
          onConfirm={() => deleteItem(dialog.kind, dialog.item)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'preview' && (
        <PreviewModal
          name={dialog.file.file_name}
          mimeType={dialog.file.mime_type}
          path={`/files/${dialog.file.file_id}/preview`}
          onDownload={() => api.download(`/files/${dialog.file.file_id}/download`, dialog.file.file_name)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'share' && <ShareModal file={dialog.item} onClose={() => setDialog(null)} />}
      {dialog?.type === 'move' && (
        <MoveModal
          kind={dialog.kind}
          item={dialog.item}
          currentFolderId={folderId}
          onMove={(destinationId) => moveItem(dialog.kind, dialog.item, destinationId)}
          onClose={() => setDialog(null)}
        />
      )}
    </AppLayout>
  );
}
