import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Header from '../components/Header.jsx';
import Notice from '../components/Notice.jsx';
import PromptModal from '../components/PromptModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import PreviewModal from '../components/PreviewModal.jsx';
import { FileIcon } from '../components/icons.jsx';
import { previewInfo } from '../utils/preview.js';
import { formatSize, formatDate } from '../utils/format.js';
import { permissionLabel, canDownload, canEdit } from '../utils/permissions.js';

const actionClass = 'rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900';

export default function SharedWithMe() {
  const [view, setView] = useState({ status: 'loading', files: [], error: '' });
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);

  const load = async () => (await api.get('/shares/received')).files;

  useEffect(() => {
    let cancelled = false;
    load()
      .then((files) => { if (!cancelled) setView({ status: 'ready', files, error: '' }); })
      .catch((err) => { if (!cancelled) setView({ status: 'error', files: [], error: err.message }); });
    return () => { cancelled = true; };
  }, []);

  const refresh = async () => {
    try {
      setView({ status: 'ready', files: await load(), error: '' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const download = async (file) => {
    setNotice(null);
    try {
      await api.download(`/shares/received/${file.file_id}/download`, file.file_name);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
      await refresh(); // the owner may have changed the permission, so show what is true now
    }
  };

  const rename = async (file, name) => {
    await api.patch(`/shares/received/${file.file_id}`, { fileName: name });
    setDialog(null);
    await refresh();
  };

  const removeFromList = async (file) => {
    await api.delete(`/shares/${file.share_id}`);
    setDialog(null);
    await refresh();
  };

  const { status, files, error } = view;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <h1 className="mb-4 text-xl font-bold text-slate-900">Shared with me</h1>
        <Notice notice={notice} onDismiss={() => setNotice(null)} />

        {status === 'loading' && <p className="py-16 text-center text-slate-500">Loading...</p>}
        {status === 'error' && <p role="alert" className="py-16 text-center text-slate-700">{error}</p>}

        {status === 'ready' && files.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">
            No files have been shared with you yet.
          </div>
        )}

        {status === 'ready' && files.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Name</th>
                  <th className="hidden px-4 py-2 font-medium sm:table-cell">Shared by</th>
                  <th className="px-4 py-2 font-medium">Permission</th>
                  <th className="hidden px-4 py-2 font-medium md:table-cell">Size</th>
                  <th className="hidden px-4 py-2 font-medium md:table-cell">Shared on</th>
                  <th className="px-4 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {files.map((f) => (
                  <tr key={f.share_id} className="hover:bg-slate-50">
                    <td className="px-4 py-2">
                      <span className="flex items-center gap-2 text-slate-900">
                        <FileIcon className="h-5 w-5 shrink-0 text-slate-400" />
                        <span className="break-all">{f.file_name}</span>
                      </span>
                    </td>
                    <td className="hidden px-4 py-2 sm:table-cell">
                      <p className="text-slate-900">{f.owner_name}</p>
                      <p className="text-xs text-slate-500">{f.owner_email}</p>
                    </td>
                    <td className="px-4 py-2">
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{permissionLabel(f.permission)}</span>
                    </td>
                    <td className="hidden px-4 py-2 text-slate-500 md:table-cell">{formatSize(f.file_size)}</td>
                    <td className="hidden px-4 py-2 text-slate-500 md:table-cell">{formatDate(f.shared_at)}</td>
                    <td className="whitespace-nowrap px-4 py-2 text-right">
                      {previewInfo(f.file_name, f.mime_type) && (
                        <button className={actionClass} aria-label={`Preview ${f.file_name}`} onClick={() => setDialog({ type: 'preview', file: f })}>Preview</button>
                      )}
                      {canDownload(f.permission) && (
                        <button className={actionClass} aria-label={`Download ${f.file_name}`} onClick={() => download(f)}>Download</button>
                      )}
                      {canEdit(f.permission) && (
                        <button className={actionClass} aria-label={`Rename ${f.file_name}`} onClick={() => setDialog({ type: 'rename', file: f })}>Rename</button>
                      )}
                      <button className={actionClass} aria-label={`Remove ${f.file_name} from my list`} onClick={() => setDialog({ type: 'remove', file: f })}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {dialog?.type === 'preview' && (
        <PreviewModal
          name={dialog.file.file_name}
          mimeType={dialog.file.mime_type}
          path={`/shares/received/${dialog.file.file_id}/preview`}
          onDownload={
            canDownload(dialog.file.permission)
              ? () => api.download(`/shares/received/${dialog.file.file_id}/download`, dialog.file.file_name)
              : undefined
          }
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'rename' && (
        <PromptModal
          title="Rename file"
          label="New name"
          initialValue={dialog.file.file_name}
          submitLabel="Rename"
          onSubmit={(name) => rename(dialog.file, name)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'remove' && (
        <ConfirmModal
          title="Remove from my list"
          message={`“${dialog.file.file_name}” will disappear from your Shared with me list. The owner keeps the file and can share it again.`}
          confirmLabel="Remove"
          onConfirm={() => removeFromList(dialog.file)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
