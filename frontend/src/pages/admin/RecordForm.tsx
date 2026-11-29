import { useState, type FormEvent } from 'react';
import type { Product } from '../../types';
import type { Category } from '../../lib/api';
import { Modal } from '../../components/Modal';

export const fieldClass = 'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-4 focus:ring-brand-200 dark:focus:ring-brand-700';
export const primaryClass = 'px-4 py-2 rounded-lg border border-transparent bg-brand-600 hover:bg-brand-700 text-white transition-all duration-300 hover:shadow-lg whitespace-nowrap disabled:opacity-50';
export const secondaryClass = 'px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-300 whitespace-nowrap disabled:opacity-50';
export function RecordForm({ kind, record, categories, onSave, onClose }: {
  kind: 'product' | 'category'; record?: Product | Category; categories: Category[];
  onSave: (body: Record<string, unknown>) => Promise<void>; onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const product = record as Product | undefined;
  const category = record as Category | undefined;
  const [images, setImages] = useState(product?.images?.join('\n') || '');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const body: Record<string, unknown> = { name: String(data.get('name')).trim(), description: String(data.get('description') || '').trim() };
    if (!body.name) { setError('Name is required.'); return; }
    if (kind === 'product') {
      const urls = images.split('\n').map(x => x.trim()).filter(Boolean);
      if (!urls.length || urls.some(url => { try { return !['http:', 'https:'].includes(new URL(url).protocol); } catch { return true; } })) { setError('Add at least one valid HTTP or HTTPS image URL.'); return; }
      Object.assign(body, { price: Number(data.get('price')), stock: Number(data.get('stock')), category_id: data.get('category_id') || null, featured: data.get('featured') === 'on', images: urls, imageUrl: urls[0] });
      // Sending the current price clears an old discount without changing the API.
      body.previous_price = data.get('previous_price') ? Number(data.get('previous_price')) : Number(data.get('price'));
    } else Object.assign(body, { is_active: data.get('is_active') === 'on', sort_order: Number(data.get('sort_order')) });
    setBusy(true); setError('');
    try { await onSave(body); } catch (err) { setError(err instanceof Error ? err.message : 'Could not save.'); } finally { setBusy(false); }
  }
  return <Modal title={`${record ? 'Edit' : 'Create'} ${kind}`} onClose={onClose} busy={busy}>
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block sm:col-span-2 text-xs text-slate-500 dark:text-slate-400">{kind === 'product' ? 'Product name' : 'Category name'}<span className="text-rose-500"> *</span><input autoFocus className={`${fieldClass} mt-1`} name="name" defaultValue={record?.name} maxLength={kind === 'product' ? 160 : 100} required /></label>
        {kind === 'product' ? <>
          <label className="text-xs text-slate-500 dark:text-slate-400">Price (DA) *<input className={`${fieldClass} mt-1`} type="number" name="price" min="0" step="0.01" defaultValue={product?.price ?? 0} required /></label>
          <label className="text-xs text-slate-500 dark:text-slate-400">Previous price<input className={`${fieldClass} mt-1`} type="number" name="previous_price" min="0" step="0.01" defaultValue={product?.previous_price} /></label>
          <label className="text-xs text-slate-500 dark:text-slate-400">Stock *<input className={`${fieldClass} mt-1`} type="number" name="stock" min="0" step="1" defaultValue={product?.stock ?? 0} required /></label>
          <label className="text-xs text-slate-500 dark:text-slate-400">Category<select className={`${fieldClass} mt-1`} name="category_id" defaultValue={product?.category_id || ''}><option value="">No category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}{!c.is_active ? ' (inactive)' : ''}</option>)}</select></label>
          <label className="sm:col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={product?.featured} />Featured product</label>
        </> : <>
          <label className="text-xs text-slate-500 dark:text-slate-400">Sort order<input className={`${fieldClass} mt-1`} type="number" name="sort_order" min="0" step="1" defaultValue={category?.sort_order ?? 0} required /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} />Active</label>
        </>}
        <label className="sm:col-span-2 text-xs text-slate-500 dark:text-slate-400">Description{kind === 'product' ? ' *' : ''}<textarea className={`${fieldClass} mt-1`} name="description" defaultValue={record?.description} rows={3} maxLength={kind === 'product' ? 4000 : 2000} required={kind === 'product'} /></label>
        {kind === 'product' && <div className="sm:col-span-2"><label className="text-xs text-slate-500 dark:text-slate-400">Product images *<textarea className={`${fieldClass} mt-1`} value={images} onChange={e => setImages(e.target.value)} rows={3} placeholder="https://example.com/product.jpg" required /></label><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">One image URL per line. The first image is the main image.</p><div className="flex gap-2 overflow-x-auto mt-2">{images.split('\n').filter(x => /^https?:\/\//.test(x.trim())).map((url, i) => <img key={i} src={url.trim()} alt={`Product image ${i + 1}`} className="size-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />)}</div></div>}
      </div>
      {error && <p role="alert" className="rounded-lg p-3 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      <footer className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-700"><button type="button" className={secondaryClass} disabled={busy} onClick={onClose}>Cancel</button><button className={primaryClass} disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></footer>
    </form>
  </Modal>;
}
