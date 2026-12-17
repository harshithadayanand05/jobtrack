import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ErrorState({
  title = 'Could not load data',
  message = 'Something went wrong. Please try again.',
  onRetry,
}) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    if (!onRetry) return;
    setIsRetrying(true);
    try {
      await onRetry();
    } catch (err) {
      // Ignore rejection; the button will be re-enabled afterwards.
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <AlertTriangle className="mb-3 text-red-400" size={40} />
      <h3 className="font-medium text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>
      {onRetry && (
        <button
          onClick={handleRetry}
          disabled={isRetrying}
          className={`btn-primary mt-2 w-full rounded-lg ${isRetrying ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isRetrying ? 'Retrying...' : 'Try again'}
        </button>
      )}
    </div>
  );
}
