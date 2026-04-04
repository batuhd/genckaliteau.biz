'use client';

import Link from 'next/link';
import { Home, Search } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-6">
          <span className="font-heading font-extrabold text-8xl sm:text-9xl bg-gradient-to-br from-primary-dark to-primary-light bg-clip-text text-transparent">
            404
          </span>
        </div>
        <h1 className="font-heading font-bold text-2xl text-text-primary mb-3">
          {t('notFound.title')}
        </h1>
        <p className="text-text-secondary mb-8">
          {t('notFound.description')}
        </p>
        <Link href="/">
          <Button size="lg">
            <Home className="w-4 h-4" />
            {t('notFound.home')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
