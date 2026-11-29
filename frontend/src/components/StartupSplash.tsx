export function StartupSplash() {
  return <div className="splash-screen fixed inset-0 z-9999 bg-cream dark:bg-gray-900 flex items-center justify-center" role="status" aria-live="polite" aria-label="Loading store">
    <div className="text-center">
      <div className="relative w-34">
        <img src={`${import.meta.env.BASE_URL}logo2.png`} alt="" className="w-24 h-24 mx-auto mb-6 animate-pulse object-contain motion-reduce:animate-none" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-32 h-32 border-4 border-primary/30 dark:border-primary-light/30 rounded-full border-t-primary dark:border-t-primary-light animate-spin motion-reduce:animate-none" />
        </div>
      </div>
      <p className="text-primary dark:text-primary-light text-lg font-medium">Loading.</p>
    </div>
  </div>;
}
