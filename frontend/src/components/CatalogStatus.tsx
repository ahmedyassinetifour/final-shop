import { CircleAlert } from 'lucide-react';

export function CatalogStatus({ loading, error, onRetry }: { loading: boolean; error: string; onRetry: () => void }) {
  if (loading) return <div className="flex items-center justify-center py-16" role="status" aria-live="polite">
    <div className="text-center">
      <div className="relative w-30 mx-auto mb-6">
        <img src={`${import.meta.env.BASE_URL}logo2.png`} alt="" className="w-20 h-20 mx-auto mb-4 animate-pulse motion-reduce:animate-none" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-28 h-28 border-4 border-primary/30 dark:border-primary-light/30 rounded-full border-t-primary dark:border-t-primary-light animate-spin motion-reduce:animate-none" />
        </div>
      </div>
      <p className="text-primary dark:text-primary-light text-base font-medium">Loading products…</p>
    </div>
  </div>;
  if (error) return <div role="alert" className="flex flex-col items-center justify-center text-center py-16 px-4">
    <CircleAlert className="h-10 w-10 text-secondary dark:text-secondary-light mb-4" />
    <h2 className="text-xl font-semibold text-primary dark:text-primary-light mb-2">Unable to load products</h2>
    <p className="max-w-lg text-gray-600 dark:text-gray-300">{error}</p>
    <button onClick={onRetry} className="mt-6 bg-primary hover:bg-primary/90 px-6 py-3 rounded-xl text-white font-medium shadow-lg transition-all duration-300">Try again</button>
  </div>;
  return null;
}
