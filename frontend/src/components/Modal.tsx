import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({ title, children, onClose, busy = false }: { title: string; children: ReactNode; onClose: () => void; busy?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    element.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { element.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }} className="cp-modal bg-transparent p-4 w-full max-w-xl max-h-screen text-slate-900 dark:text-slate-100" aria-labelledby="modal-title">
    <div className="w-full rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-zoomIn">
      <header className="flex items-center justify-between gap-3"><h2 id="modal-title" className="text-xl font-semibold">{title}</h2><button type="button" aria-label="Close" disabled={busy} onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"><X className="size-5" /></button></header>
      {children}
    </div>
  </dialog>;
}
