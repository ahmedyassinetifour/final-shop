import { useState, type FormEvent } from 'react';
import { AtSign, CircleCheck, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { api, waitForApi, type User } from '../lib/api';
import { signedIn, type Session } from '../store/authSlice';

const input = 'w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition-colors duration-200';
export function Auth({ signup, go }: { signup: boolean; go: (path: string) => void }) {
  const dispatch = useDispatch();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [progress, setProgress] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    if (signup && password !== data.get('confirm')) { setError('The passwords do not match.'); return; }
    setError(''); setBusy(true);
    let accountCreated = signup && registeredEmail === email.toLowerCase();
    try {
      setProgress('Connecting to server…');
      await waitForApi();
      if (signup && !accountCreated) {
        setProgress('Creating account…');
        await api<{ user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
        accountCreated = true;
        setRegisteredEmail(email.toLowerCase());
      }
      setProgress('Signing in…');
      const session = await api<Session>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      dispatch(signedIn(session)); go('/cpanel/products');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign in failed.';
      setError(accountCreated ? `Your account was created, but sign-in failed. ${message} You can try signing in again using the same email and password.` : message);
    }
    finally { setBusy(false); }
  }
  return <main className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-slate-50 dark:bg-slate-950">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_-10%,rgba(70,159,154,0.18),transparent_70%)]" />
    <div className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" />
    <section className="relative w-full max-w-md animate-enter"><article className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl ring-1 ring-slate-200/70 dark:ring-slate-800 p-8">
      <header className="text-center mb-8"><figure className="mb-5"><div className="w-16 h-16 rounded-2xl bg-brand-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-brand-600/25"><CircleCheck className="w-8 h-8" /></div></figure><h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1.5">{signup ? 'Create your account' : 'Welcome back'}</h1><p className="text-slate-500 dark:text-slate-400">{signup ? 'Get started with the control panel' : 'Sign in to your admin account'}</p></header>
      <form onSubmit={submit} className="space-y-5">
        {signup && <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Full name<input className={`${input} mt-2`} name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>}
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email address<div className="relative mt-2"><input className={`${input} pr-12`} type="email" name="email" autoComplete="email" placeholder="Enter your email" required /><AtSign className="absolute right-3 top-3.5 size-5 text-slate-400" /></div></label>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password<div className="relative mt-2"><input className={`${input} pr-12`} type={visible ? 'text' : 'password'} name="password" minLength={signup ? 8 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} placeholder="Enter your password" required /><button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">{visible ? <Eye className="size-5" /> : <EyeOff className="size-5" />}</button></div></label>
        {signup && <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Confirm password<input className={`${input} mt-2`} type={visible ? 'text' : 'password'} name="confirm" minLength={8} autoComplete="new-password" required /></label>}
        {error && <p role="alert" className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg p-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button disabled={busy} className="w-full bg-brand-600 hover:bg-brand-700 text-white py-3 px-4 rounded-lg font-medium shadow-sm shadow-brand-600/20 transition-all duration-200 disabled:opacity-50">{busy ? <span role="status" className="flex items-center justify-center gap-2"><LoaderCircle className="size-5 animate-spin" />{progress}</span> : signup && registeredEmail ? 'Continue to sign in' : signup ? 'Create account' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{signup ? 'Already have an account?' : 'New here?'} <button className="font-medium text-brand-700 dark:text-brand-400" onClick={() => go(signup ? '/login' : '/signup')}>{signup ? 'Sign in' : 'Create account'}</button></p>
      <button className="block mx-auto mt-4 text-sm text-slate-500 dark:text-slate-400 hover:underline" onClick={() => go('/')}>Back to store</button>
    </article></section>
  </main>;
}
