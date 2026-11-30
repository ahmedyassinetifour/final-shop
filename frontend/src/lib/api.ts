import type { Product } from '../types';

// Local development uses the local API; production builds use the hosted Render API unless VITE_API_URL overrides it.
const baseUrl = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000/api' : 'https://fanuna-api.onrender.com/api')).replace(/\/$/, '');
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

function pause(milliseconds: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(signal.reason); return; }
    const abort = () => { window.clearTimeout(timer); reject(signal?.reason); };
    const timer = window.setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(); }, milliseconds);
    signal?.addEventListener('abort', abort, { once: true });
  });
}

export async function api<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const readOnly = ['GET', 'HEAD'].includes((options.method || 'GET').toUpperCase());
  const deadline = Date.now() + 20000;
  let attempt = 0;
  while (true) {
    options.signal?.throwIfAborted();
    const controller = new AbortController();
    const abort = () => controller.abort(options.signal?.reason);
    options.signal?.addEventListener('abort', abort, { once: true });
    const timeout = window.setTimeout(() => controller.abort(), Math.max(1, Math.min(readOnly ? 8000 : 20000, deadline - Date.now())));
    let response: Response | null = null;
    let data: unknown;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        ...options,
        signal: controller.signal,
        headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
      });
      data = await response.json();
    } catch {
      options.signal?.throwIfAborted();
      if (!readOnly || Date.now() >= deadline) {
        throw new ApiError(readOnly
          ? 'The API is unavailable. Make sure the backend terminal shows “Connected to MongoDB” and “Fanuna API listening”, then try again.'
          : 'The server connection was interrupted. The request may have completed; check the result before submitting again.', 0);
      }
      // Only safe reads are retried. Never replay registration or other writes.
      response = null;
    } finally {
      window.clearTimeout(timeout);
      options.signal?.removeEventListener('abort', abort);
    }
    if (response) {
      const error = data && typeof data === 'object' && 'error' in data ? String(data.error) : `Request failed (${response.status}).`;
      if (response.ok) return data as T;
      if (!readOnly || ![502, 503, 504].includes(response.status) || Date.now() >= deadline) throw new ApiError(error, response.status);
    }
    await pause(Math.min(500 * 2 ** Math.min(attempt++, 2), Math.max(0, deadline - Date.now())), options.signal);
  }
}

// Auth submits wait for the database-backed server to finish starting, using a
// safe GET before sending a mutation exactly once.
export const waitForApi = () => api<{ status: string }>('/health');
export function normalizeProduct(product: Product & { imageUrl?: string }): Product {
  return { ...product, category: product.category || '', images: product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [] };
}
export const getProducts = async (signal?: AbortSignal, token?: string) => (await api<Product[]>('/products', { signal }, token)).map(normalizeProduct);
export type Category = { id: string; name: string; description: string; is_active: boolean; sort_order: number; products_count?: number };
export type User = { id: string; name: string; email: string };
