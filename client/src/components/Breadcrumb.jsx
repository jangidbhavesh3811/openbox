import { Link } from 'react-router-dom';
import { ChevronIcon } from './icons.jsx';

// "My files > Documents > College". Every part except the last is a link.
export default function Breadcrumb({ path }) {
  const items = [{ label: 'My files', to: '/' }, ...path.map((f) => ({ label: f.folder_name, to: `/folder/${f.folder_id}` }))];
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.to} className="flex items-center gap-1">
              {i > 0 && <ChevronIcon className="h-4 w-4 text-slate-400" />}
              {last ? (
                <span aria-current="page" className="font-semibold text-slate-900">{item.label}</span>
              ) : (
                <Link to={item.to} className="text-indigo-600 hover:underline">{item.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
