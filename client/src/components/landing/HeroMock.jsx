import { FolderIcon, FileIcon } from '../icons.jsx';

// A decorative picture of the file browser. It is hidden from screen readers (aria-hidden).
export default function HeroMock() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <div className="rounded-2xl bg-white text-slate-900 shadow-2xl shadow-indigo-950/40">
        <div className="flex items-center gap-2 rounded-t-2xl bg-slate-100 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-red-300" />
          <span className="h-3 w-3 rounded-full bg-amber-300" />
          <span className="h-3 w-3 rounded-full bg-green-300" />
          <span className="ml-3 text-xs text-slate-500">My files › Documents</span>
        </div>

        <ul className="divide-y divide-slate-100 px-4 py-1 text-sm">
          <li className="flex items-center gap-3 py-3">
            <FolderIcon className="h-5 w-5 text-indigo-500" />
            <span className="flex-1 font-semibold">College</span>
            <span className="text-xs text-slate-400">—</span>
          </li>
          <li className="flex items-center gap-3 py-3">
            <FileIcon className="h-5 w-5 text-slate-400" />
            <span className="flex-1">Class Notes.pdf</span>
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">Shared</span>
            <span className="w-14 text-right text-xs text-slate-400">1.2 MB</span>
          </li>
          <li className="flex items-center gap-3 py-3">
            <FileIcon className="h-5 w-5 text-slate-400" />
            <span className="flex-1">photo.png</span>
            <span className="w-14 text-right text-xs text-slate-400">480 KB</span>
          </li>
        </ul>

        <div className="flex justify-end gap-2 px-4 pb-4 pt-2 text-sm font-semibold">
          <span className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700">New folder</span>
          <span className="rounded-lg bg-indigo-600 px-3 py-1.5 text-white">Upload</span>
        </div>
      </div>

      {/* a small storage card that overlaps the corner */}
      <div className="absolute -bottom-6 -left-4 w-44 rounded-xl bg-white p-3 text-slate-900 shadow-xl shadow-indigo-950/30 sm:-left-8">
        <p className="text-xs font-medium text-slate-700">Storage</p>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-2/5 rounded-full bg-indigo-600" />
        </div>
      </div>
    </div>
  );
}
