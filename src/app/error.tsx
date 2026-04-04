'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      console.error(error);
    }
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-error/10 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-error" />
        </div>
        <h1 className="font-heading font-bold text-2xl text-text-primary mb-3">
          Bir Hata Oluştu
        </h1>
        <p className="text-text-secondary mb-8">
          Beklenmeyen bir hata meydana geldi. Lütfen tekrar deneyin.
        </p>
        <Button onClick={reset} size="lg">
          <RefreshCw className="w-4 h-4" />
          Tekrar Dene
        </Button>
      </div>
    </div>
  );
}
