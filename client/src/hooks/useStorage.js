import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const EVENT = 'openbox:storage-changed';

// Call this after anything that changes how much space is used (upload, delete),
// so every storage bar on the screen updates by itself.
export const notifyStorageChanged = () => window.dispatchEvent(new Event(EVENT));

// Gives { status, usedBytes, quotaBytes, fileCount } and keeps it up to date
export default function useStorage() {
  const [state, setState] = useState({ status: 'loading', usedBytes: 0, quotaBytes: 0, fileCount: 0 });

  const load = useCallback(() => {
    api.get('/storage')
      .then((data) => setState({ status: 'ready', ...data }))
      .catch(() => setState((s) => (s.status === 'ready' ? s : { ...s, status: 'error' })));
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(EVENT, load);
    return () => window.removeEventListener(EVENT, load);
  }, [load]);

  return state;
}
