// Which files OpenBox can show inside the app, and how.
// We decide the content type OURSELVES from the file extension (the type sent at upload time
// can be wrong or missing), and we only ever show a small safe list of kinds.
const IMAGE = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', svg: 'image/svg+xml', avif: 'image/avif' };
const VIDEO = { mp4: 'video/mp4', webm: 'video/webm' };
const AUDIO = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4' };
const TEXT = [
  'txt', 'md', 'csv', 'json', 'log', 'xml', 'yml', 'yaml', 'ini', 'sql', 'tex',
  'js', 'jsx', 'ts', 'tsx', 'py', 'java', 'c', 'cpp', 'h', 'cs', 'go', 'rs', 'rb', 'php', 'sh', 'bat',
  'html', 'htm', 'css', 'scss',
];

export const MAX_TEXT_BYTES = 200 * 1024; // text previews show the first 200 KB only

const extensionOf = (name) => {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i + 1).toLowerCase() : '';
};

// Returns { kind: 'image' | 'pdf' | 'video' | 'audio' | 'text', type } or null when the file cannot be previewed
export const previewInfo = (name, mimeType = '') => {
  const ext = extensionOf(name);
  if (IMAGE[ext]) return { kind: 'image', type: IMAGE[ext] };
  if (ext === 'pdf') return { kind: 'pdf', type: 'application/pdf' };
  if (VIDEO[ext]) return { kind: 'video', type: VIDEO[ext] };
  if (AUDIO[ext]) return { kind: 'audio', type: AUDIO[ext] };
  if (TEXT.includes(ext)) return { kind: 'text', type: 'text/plain' };

  // Unknown extension: fall back to the type the browser reported when the file was uploaded
  if (ext === '') {
    const mime = String(mimeType).toLowerCase();
    if (Object.values(IMAGE).includes(mime)) return { kind: 'image', type: mime };
    if (mime === 'application/pdf') return { kind: 'pdf', type: mime };
    if (Object.values(VIDEO).includes(mime)) return { kind: 'video', type: mime };
    if (Object.values(AUDIO).includes(mime)) return { kind: 'audio', type: mime };
    if (mime.startsWith('text/') || mime === 'application/json') return { kind: 'text', type: 'text/plain' };
  }
  return null;
};
