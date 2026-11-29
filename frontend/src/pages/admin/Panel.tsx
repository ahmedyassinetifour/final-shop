import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Check, Folder, Home, LoaderCircle, LogOut, Menu, Moon, Package, Pencil, Plus, Sun, Trash2, X } from 'lucide-react';
import type { Product } from '../../types';
import { api, ApiError, getProducts, type Category } from '../../lib/api';
import { signedOut, type Session } from '../../store/authSlice';
import { money } from '../../lib/format';
import { Modal } from '../../components/Modal';
import { RecordForm, fieldClass, primaryClass, secondaryClass } from './RecordForm';

export function Panel({ path, go, session, dark, toggleTheme }: { path: string; go: (path: string) => void; session: Session; dark: boolean; toggleTheme: () => void }) {
  const dispatch = useDispatch();
  const categoriesPage = path === '/cpanel/categories';
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<{ kind: 'product' | 'category'; record?: Product | Category } | null>(null);
  const [deleting, setDeleting] = useState<{ kind: 'product' | 'category'; record: Product | Category } | null>(null);
  const [busy, setBusy] = useState(false);
  function logout() { dispatch(signedOut()); go('/login'); }
  function handleError(err: unknown) {
    if (err instanceof ApiError && err.status === 401) { logout(); return; }
    setError(err instanceof Error ? err.message : 'Could not load the control panel.');
  }
  async function reload() {
    setLoading(true); setError('');
    try { const [p, c] = await Promise.all([getProducts(undefined, session.token), api<Category[]>('/admin/categories', {}, session.token)]); setProducts(p); setCategories(c); }
    catch (err) { handleError(err); } finally { setLoading(false); }
  }
  useEffect(() => { void reload(); }, [session.token]);
  useEffect(() => { setQuery(''); setMenu(false); setProfile(false); }, [path]);
  useEffect(() => { if (!menu) return; const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, [menu]);
  async function save(body: Record<string, unknown>) {
    if (!form) return;
    try { await api(`${form.kind === 'product' ? '/products' : '/admin/categories'}${form.record ? `/${form.record.id}` : ''}`, { method: form.record ? 'PUT' : 'POST', body: JSON.stringify(body) }, session.token); }
    catch (err) { if (err instanceof ApiError && err.status === 401) logout(); throw err; }
    setForm(null); setMessage('Changes saved.'); await reload();
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true); setError('');
    try { await api(`${deleting.kind === 'product' ? '/products' : '/admin/categories'}/${deleting.record.id}`, { method: 'DELETE' }, session.token); setDeleting(null); setMessage('Deleted successfully.'); await reload(); }
    catch (err) { setDeleting(null); handleError(err); } finally { setBusy(false); }
  }
  async function toggleCategory(c: Category) {
    setBusy(true); setError('');
    try { await api(`/admin/categories/${c.id}`, { method: 'PUT', body: JSON.stringify({ is_active: !c.is_active }) }, session.token); await reload(); } catch (err) { handleError(err); } finally { setBusy(false); }
  }
  const filteredProducts = products.filter(p => `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()));
  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
  return <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100" dir="ltr">
    {menu && <button aria-label="Close menu" onClick={() => setMenu(false)} className="fixed inset-0 bg-slate-900/50 z-40 xl:hidden" />}
    <aside id="sidebar" className={`w-72 shrink-0 flex flex-col gap-2 p-4 bg-white dark:bg-slate-800 xl:bg-white/95 xl:dark:bg-slate-800/95 xl:backdrop-blur-xl fixed xl:sticky top-0 h-screen z-50 xl:z-auto transition-all duration-300 shadow-2xl left-0 border-r border-slate-200/70 dark:border-slate-700/70 ${menu ? 'translate-x-0' : '-translate-x-full xl:translate-x-0 invisible xl:visible'}`}>
      <div className="flex items-center justify-between px-2 py-2"><div className="flex items-center gap-3"><img src={`${import.meta.env.BASE_URL}logo2.png`} alt="Fanuna" className="h-12 w-12 object-cover bg-brand-100 rounded-lg" /><div><div className="font-extrabold">Control panel</div><div className="text-xs text-slate-500 dark:text-slate-400">Manage your store</div><div className="text-sm font-medium text-brand-600 dark:text-brand-400 xl:hidden mt-1">{categoriesPage ? 'Categories' : 'Products'}</div></div></div><button aria-label="Close menu" onClick={() => setMenu(false)} className="xl:hidden min-h-11 min-w-11 grid place-items-center text-slate-400 rounded-lg"><X className="size-5" /></button></div>
      <nav className="space-y-1 flex-1 overflow-y-auto">{[{ path: '/cpanel/products', title: 'Products', icon: Package }, { path: '/cpanel/categories', title: 'Categories', icon: Folder }, { path: '/', title: 'Visit store', icon: Home }].map(item => <button key={item.path} onClick={() => go(item.path)} className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-300 text-sm font-medium ${path === item.path || (path === '/cpanel' && item.path.endsWith('products')) ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 font-semibold' : ''}`}><item.icon className="size-5" />{item.title}</button>)}</nav>
    </aside>
    <div className="flex-1 min-w-0"><header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg border-b border-slate-200/70 dark:border-slate-700/70"><div className="flex items-center justify-between px-4 py-3"><button className="xl:hidden h-11 w-11 grid place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="sidebar" aria-label="Menu"><Menu className="size-5" /></button><p className="hidden xl:block text-sm text-slate-600 dark:text-slate-300 truncate">Welcome, {session.user.name}</p><div className="flex items-center gap-3 ms-auto"><button onClick={toggleTheme} className="h-10 w-10 grid place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700" aria-label={dark ? 'Light mode' : 'Dark mode'}>{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button><button onClick={() => setProfile(!profile)} aria-label="Profile" aria-expanded={profile} className="h-10 w-10 rounded-full bg-brand-600 text-white grid place-items-center text-lg font-bold uppercase">{session.user.name[0]}</button></div></div></header>
      {profile && <><button className="fixed inset-0 z-30" aria-label="Close profile" onClick={() => setProfile(false)} /><div className="fixed z-40 top-16 right-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden"><div className="p-4 border-b border-slate-200 dark:border-slate-700"><p className="font-semibold">{session.user.name}</p><p className="text-sm text-slate-500 dark:text-slate-400">{session.user.email}</p></div><button onClick={logout} className="flex items-center gap-2 w-full px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-700"><LogOut className="size-4" />Log out</button></div></>}
      <main className="p-4 md:p-6 lg:p-8 pb-12 space-y-6 animate-fadeIn">
        {error && <div role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 p-4">{error}<button className="underline ml-3" onClick={() => void reload()}>Retry</button></div>}
        {message && <p role="status" className="rounded-lg p-3 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30">{message}<button aria-label="Dismiss" className="float-right" onClick={() => setMessage('')}><X className="size-5" /></button></p>}
        {categoriesPage && <header><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-xl font-bold text-slate-800 dark:text-slate-200">Categories</h1><p className="text-slate-600 dark:text-slate-400 mt-1">Manage your product categories</p></div><button disabled={loading} onClick={() => setForm({ kind: 'category' })} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg border border-transparent transition-all duration-300 hover:shadow-lg flex items-center justify-center gap-2 font-medium w-full sm:w-auto whitespace-nowrap"><Plus className="size-5" />Add category</button></div></header>}
        <section className={categoriesPage ? 'bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6' : 'rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 shadow-soft'}>
          {!categoriesPage && <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6"><h1 className="text-xl font-bold">{categoriesPage ? 'Categories' : 'Products'}</h1><div className="flex flex-col sm:flex-row gap-3"><input aria-label="Search by name" className={fieldClass} placeholder="Search by name…" value={query} onChange={e => setQuery(e.target.value)} /><button className={primaryClass} disabled={loading} onClick={() => setForm({ kind: categoriesPage ? 'category' : 'product' })}><span className="inline-flex items-center gap-2"><Plus className="size-4" />{categoriesPage ? 'Add category' : 'Add product'}</span></button></div></div>}
          {loading ? <div role="status" className="py-12 flex justify-center gap-3 text-slate-500 dark:text-slate-400"><LoaderCircle className="animate-spin size-6" />Loading…</div> : categoriesPage ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{filteredCategories.map(c => <article key={c.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:shadow-md transition-shadow"><div className="flex flex-wrap justify-between items-center gap-2"><h3 className="font-semibold text-lg">{c.name}</h3><div className="flex gap-2"><button disabled={busy} aria-label={c.is_active ? 'Deactivate category' : 'Activate category'} title={c.is_active ? 'Deactivate category' : 'Activate category'} onClick={() => void toggleCategory(c)} className={`p-2 rounded-lg ${c.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>{c.is_active ? <Check className="size-4" /> : <X className="size-4" />}</button><button aria-label="Edit category" onClick={() => setForm({ kind: 'category', record: c })} className="p-2 bg-brand-100 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 rounded-lg"><Pencil className="size-4" /></button><button aria-label="Delete category" onClick={() => setDeleting({ kind: 'category', record: c })} className="p-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg"><Trash2 className="size-4" /></button></div></div><p className="text-slate-600 dark:text-slate-400 text-sm mt-1">{c.description}</p><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{c.products_count || 0} products · Order {c.sort_order} · {c.is_active ? 'Active' : 'Inactive'}</p></article>)}</div> : <div className="overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 text-left"><th className="py-3 w-full sm:w-auto">Name</th><th className="py-3 hidden lg:table-cell">Images</th><th className="py-3">Price</th><th className="py-3 hidden 2xl:table-cell">Previous price</th><th className="py-3 hidden sm:table-cell">Category</th><th className="py-3 hidden 2xl:table-cell">Featured</th><th className="py-3 hidden sm:table-cell">Stock</th><th className="py-3 text-end">Actions</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-700">{filteredProducts.map(p => <tr key={p.id}><td className="py-3 pr-3 font-medium">{p.name}</td><td className="py-3 hidden lg:table-cell"><div className="flex gap-1">{p.images.slice(0, 2).map((url, i) => <img key={i} src={url} alt={p.name} className="w-8 h-8 rounded object-cover bg-slate-100 dark:bg-slate-700" />)}</div></td><td className="py-3 whitespace-nowrap pr-3">{money(p.price)}</td><td className="py-3 hidden 2xl:table-cell line-through text-slate-500 dark:text-slate-400">{p.previous_price && p.previous_price > p.price ? money(p.previous_price) : '–'}</td><td className="py-3 hidden sm:table-cell"><span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 px-2 py-1 rounded">{p.category || '–'}</span></td><td className="py-3 hidden 2xl:table-cell">{p.featured ? <span className="px-2 py-1 text-xs rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">Featured</span> : '–'}</td><td className={`py-3 text-center hidden sm:table-cell ${p.stock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{p.stock}</td><td className="py-3 text-right"><div className="flex flex-col sm:flex-row gap-2 justify-end"><button className={secondaryClass} onClick={() => setForm({ kind: 'product', record: p })}>Edit</button><button className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-all duration-300" onClick={() => setDeleting({ kind: 'product', record: p })}>Delete</button></div></td></tr>)}</tbody></table></div>}
          {!loading && !(categoriesPage ? filteredCategories.length : filteredProducts.length) && <div className="text-center py-12"><Package className="size-10 mx-auto mb-3 text-slate-400" /><p className="font-semibold">{query ? 'No matching results' : categoriesPage ? 'No categories yet' : 'No products yet'}</p><p className="text-sm text-slate-500 dark:text-slate-400">{query ? 'Try a different search.' : 'Add your first item to get started.'}</p></div>}
        </section>
      </main>
    </div>
    {form && <RecordForm {...form} categories={categories} onClose={() => setForm(null)} onSave={save} />}
    {deleting && <Modal title={`Delete ${deleting.kind}`} onClose={() => setDeleting(null)} busy={busy}><p>Delete “{deleting.record.name}”?{deleting.kind === 'category' ? ' Linked products will stay in the store without this category.' : ' This cannot be undone.'}</p><div className="flex justify-end gap-2"><button className={secondaryClass} disabled={busy} onClick={() => setDeleting(null)}>Cancel</button><button className="px-4 py-2 bg-rose-600 text-white rounded-lg disabled:opacity-50" disabled={busy} onClick={() => void remove()}>{busy ? 'Deleting…' : 'Delete'}</button></div></Modal>}
  </div>;
}
