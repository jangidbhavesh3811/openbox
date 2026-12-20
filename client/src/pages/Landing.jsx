import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import HeroMock from '../components/landing/HeroMock.jsx';
import {
  FolderIcon, EyeIcon, UsersIcon, DriveIcon, ShieldIcon, MonitorIcon, UploadIcon, CheckIcon, CloseIcon, ChevronIcon,
} from '../components/icons.jsx';

const FEATURES = [
  { Icon: FolderIcon, title: 'Organise with folders', text: 'Create folders inside folders, move files around, and always see where you are with a clear path at the top.' },
  { Icon: EyeIcon, title: 'Preview without downloading', text: 'Open images, PDFs, text and code files, video and audio right in your browser.' },
  { Icon: UsersIcon, title: 'Share with the right access', text: 'Share a file with another OpenBox user by email, and choose whether they can only view it, also download it, or also rename it.' },
  { Icon: DriveIcon, title: 'See your storage', text: 'A storage bar always shows how much space you have used and how much is left.' },
  { Icon: ShieldIcon, title: 'Private by default', text: 'Only you can see your files. Passwords are stored in scrambled form, and changing yours logs you out everywhere else.' },
  { Icon: MonitorIcon, title: 'Nothing to install', text: 'OpenBox runs in your browser. Create an account, log in, and your files are there.' },
];

const STEPS = [
  { title: 'Create your account', text: 'Register with your name, email and a password. It takes a minute.' },
  { title: 'Upload and organise', text: 'Upload your files and put them into folders to keep everything tidy.' },
  { title: 'Share what you choose', text: 'Give another user access to a file and decide what they are allowed to do with it.' },
];

// [what the person can do, view, download, edit]
const PERMISSION_ROWS = [
  ['See the file in "Shared with me"', true, true, true],
  ['Preview it in the browser', true, true, true],
  ['Download it', false, true, true],
  ['Rename it', false, false, true],
];

const FAQ = [
  { q: 'Who can see my files?', a: 'Only you, and the people you share a file with, and only with the access you chose for them. You can change or remove that access at any time.' },
  { q: 'Which files can I preview?', a: 'Images, PDFs, text and code files, video and audio. Word, Excel and PowerPoint files can be stored and downloaded, but they cannot be previewed in the browser.' },
  { q: 'Is there a limit on file size or storage?', a: 'Yes. Each file has a size limit (10 MB by default) and each account has its own storage limit, which the storage bar in the sidebar shows.' },
  { q: 'Do I need to install anything?', a: 'No. OpenBox works in your browser.' },
];

const primaryLink = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700';
const sectionTitle = 'text-3xl font-bold tracking-tight text-slate-900';

export default function Landing() {
  useEffect(() => {
    document.title = 'OpenBox | Simple cloud storage';
    return () => { document.title = 'OpenBox'; };
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:shadow">
        Skip to content
      </a>

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="OpenBox home"><Logo className="text-lg" /></Link>
          <nav aria-label="Page sections" className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900">How it works</a>
            <a href="#sharing" className="hover:text-slate-900">Sharing</a>
            <a href="#faq" className="hover:text-slate-900">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Log in</Link>
            <Link to="/register" className={primaryLink}>Get started</Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* ---------- hero ---------- */}
        <section className="relative overflow-hidden bg-[linear-gradient(135deg,#1e1b4b,#4338ca_60%,#6d5df0)] text-white">
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5" />
          <div aria-hidden="true" className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/5" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
            <div>
              <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100">A simple cloud storage platform</p>
              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Store, organise and share your files, simply.</h1>
              <p className="mt-5 max-w-xl text-lg text-indigo-100">
                OpenBox lets you keep your files in one place, open them without downloading, and share them with exactly the access you choose.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register" className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">Get started</Link>
                <Link to="/login" className="rounded-lg border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Log in</Link>
              </div>
              <ul className="mt-8 space-y-2 text-sm text-indigo-100">
                {['Nothing to install', 'Preview files right in your browser', 'You control who can see what'].map((item) => (
                  <li key={item} className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-green-300" />{item}</li>
                ))}
              </ul>
            </div>
            <div className="pb-6 lg:pl-8"><HeroMock /></div>
          </div>
        </section>

        {/* ---------- features ---------- */}
        <section id="features" aria-labelledby="features-title" className="scroll-mt-16 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 id="features-title" className={sectionTitle}>What you can do</h2>
              <p className="mt-3 text-slate-600">Everything you need to keep your files in order and share them safely.</p>
            </div>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ Icon, title, text }) => (
                <li key={title} className="rounded-2xl border border-slate-200 p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Icon /></span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- how it works ---------- */}
        <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-16 bg-slate-50 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 id="how-title" className={sectionTitle}>How it works</h2>
              <p className="mt-3 text-slate-600">Three steps from nothing to shared.</p>
            </div>
            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative rounded-2xl bg-white p-6 shadow-sm">
                  <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- sharing and permissions ---------- */}
        <section id="sharing" aria-labelledby="sharing-title" className="scroll-mt-16 bg-white py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <div>
              <h2 id="sharing-title" className={sectionTitle}>You decide who can do what</h2>
              <p className="mt-4 text-slate-600">
                When you share a file, you pick one of three levels. Each level includes everything in the one before it, and you can change it or take it away whenever you like.
              </p>
              <p className="mt-4 text-sm text-slate-500">Only the owner of a file can delete it or change who it is shared with.</p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">What each sharing level allows</caption>
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">They can</th>
                    <th scope="col" className="px-3 py-3 text-center font-medium">View</th>
                    <th scope="col" className="px-3 py-3 text-center font-medium">Download</th>
                    <th scope="col" className="px-3 py-3 text-center font-medium">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PERMISSION_ROWS.map(([label, ...allowed]) => (
                    <tr key={label}>
                      <th scope="row" className="px-4 py-3 font-medium text-slate-800">{label}</th>
                      {allowed.map((yes, i) => (
                        <td key={i} className="px-3 py-3 text-center">
                          {yes ? <CheckIcon className="mx-auto h-5 w-5 text-green-600" /> : <CloseIcon className="mx-auto h-4 w-4 text-slate-300" />}
                          <span className="sr-only">{yes ? 'Yes' : 'No'}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 bg-slate-50 py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 id="faq-title" className={`${sectionTitle} text-center`}>Questions</h2>
            <div className="mt-10 space-y-3">
              {FAQ.map(({ q, a }) => (
                <details key={q} className="group rounded-xl border border-slate-200 bg-white px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                    {q}
                    <ChevronIcon className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- final call to action ---------- */}
        <section aria-labelledby="cta-title" className="bg-[linear-gradient(135deg,#1e1b4b,#4338ca_60%,#6d5df0)] py-16 text-white">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 id="cta-title" className="text-3xl font-bold tracking-tight">Ready to try OpenBox?</h2>
            <p className="mt-3 text-indigo-100">Create an account in a minute and upload your first file.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/register" className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">Create your account</Link>
              <Link to="/login" className="rounded-lg border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Log in</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span>A cloud storage project built with React, Node.js, Express and PostgreSQL.</span>
          </div>
          <nav aria-label="Footer" className="flex gap-4">
            <Link to="/login" className="hover:text-slate-900">Log in</Link>
            <Link to="/register" className="hover:text-slate-900">Create account</Link>
            <a href="#main" className="inline-flex items-center gap-1 hover:text-slate-900"><UploadIcon className="h-4 w-4" />Back to top</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
