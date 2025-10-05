import React, { useState, useEffect } from 'react';

export default function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-slate-50/95 dark:bg-slate-950/95 flex justify-center items-center text-center z-[9999] p-4">
      <div className="max-w-md">
        <div className="text-6xl mb-4" role="img" aria-label="No connection icon">🚫</div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          No Internet Connection
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mb-8">
          You appear to be offline. Some features may be limited, but you can continue to browse cached content.
        </p>
        <button
          className="bg-blue-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
          onClick={() => window.location.reload()}
        >
          Retry Connection
        </button>
      </div>
    </div>
  );
}