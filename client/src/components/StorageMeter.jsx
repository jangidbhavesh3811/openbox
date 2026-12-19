import useStorage from '../hooks/useStorage.js';
import { formatSize } from '../utils/format.js';

// The storage bar. variant "compact" is the small one in the sidebar, "full" is the big one on the Settings page.
export default function StorageMeter({ variant = 'compact' }) {
  const { status, usedBytes, quotaBytes, fileCount } = useStorage();
  const full = variant === 'full';

  if (status === 'loading') return <p className="text-xs text-slate-500">Loading storage...</p>;
  if (status === 'error') return <p className="text-xs text-slate-500">Storage information is not available.</p>;

  const percent = quotaBytes > 0 ? Math.min(100, (usedBytes / quotaBytes) * 100) : 0;
  const shownWidth = usedBytes > 0 ? Math.max(percent, 2) : 0; // a tiny amount is still visible
  const color = percent >= 95 ? 'bg-red-500' : percent >= 80 ? 'bg-amber-500' : 'bg-indigo-600';
  const free = Math.max(quotaBytes - usedBytes, 0);

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className={full ? 'text-sm font-medium text-slate-900' : 'text-xs font-medium text-slate-700'}>Storage</span>
        <span className="text-xs text-slate-500">{Math.round(percent)}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Storage used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className={`w-full overflow-hidden rounded-full bg-slate-200 ${full ? 'h-3' : 'h-2'}`}
      >
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${shownWidth}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{formatSize(usedBytes)} of {formatSize(quotaBytes)} used</p>

      {full && (
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg bg-slate-50 px-2 py-3">
            <dt className="text-xs text-slate-500">Used</dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-900">{formatSize(usedBytes)}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 px-2 py-3">
            <dt className="text-xs text-slate-500">Free</dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-900">{formatSize(free)}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 px-2 py-3">
            <dt className="text-xs text-slate-500">Files</dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-900">{fileCount}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
