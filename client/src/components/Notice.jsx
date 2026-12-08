// A message bar: red for errors, green for success
export default function Notice({ notice, onDismiss }) {
  if (!notice) return null;
  const isError = notice.type === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`mb-4 flex items-start justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
        isError ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
      }`}
    >
      <span>{notice.text}</span>
      <button onClick={onDismiss} className="font-medium underline">Dismiss</button>
    </div>
  );
}
