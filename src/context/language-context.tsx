'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  Suspense,
  type ReactNode,
} from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { translations } from '@/config/translations';
import type { Language } from '@/types';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  getLocalized: (obj: Record<string, unknown>, field: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * Nokta notasyonu ile nested obje değerine erişim.
 * Örn: getNestedValue(translations.tr, 'nav.home') → 'Ana Sayfa'
 */
function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split('.');
  let current: unknown = obj;

  for (const key of keys) {
    if (current && typeof current === 'object' && key in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path; // Bulunamadıysa key'in kendisini döndür
    }
  }

  return typeof current === 'string' ? current : path;
}

function LanguageProviderInner({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Dil belirleme: URL > localStorage > varsayılan (tr)
  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const urlLang = new URLSearchParams(window.location.search).get('lang');
      if (urlLang === 'en') return 'en';

      const stored = localStorage.getItem('gkau-lang');
      if (stored === 'en') return 'en';
    }
    return 'tr';
  });

  // URL'deki lang parametresini izle
  useEffect(() => {
    const urlLang = searchParams.get('lang');
    if (urlLang === 'en' && lang !== 'en') {
      setLangState('en');
    } else if (!urlLang && lang === 'en') {
      // URL'den lang kaldırıldıysa localStorage'a bak
      const stored = localStorage.getItem('gkau-lang');
      if (stored !== 'en') {
        setLangState('tr');
      }
    }
  }, [searchParams, lang]);

  // Dil değiştirme
  const setLang = useCallback(
    (newLang: Language) => {
      setLangState(newLang);
      localStorage.setItem('gkau-lang', newLang);

      // URL'yi güncelle
      const params = new URLSearchParams(searchParams.toString());
      if (newLang === 'en') {
        params.set('lang', 'en');
      } else {
        params.delete('lang');
      }

      const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
      router.replace(newUrl, { scroll: false });
    },
    [searchParams, pathname, router]
  );

  // Çeviri fonksiyonu — nokta notasyonu destekler
  // Örn: t('nav.home') → 'Ana Sayfa' veya 'Home'
  const t = useCallback(
    (key: string): string => {
      return getNestedValue(
        translations[lang] as unknown as Record<string, unknown>,
        key
      );
    },
    [lang]
  );

  // Dinamik içerik lokalizasyonu
  // Örn: getLocalized(announcement, 'title') → announcement.title_tr veya announcement.title_en
  const getLocalized = useCallback(
    (obj: Record<string, unknown>, field: string): string => {
      if (lang === 'en') {
        const enValue = obj[`${field}_en`];
        if (enValue && typeof enValue === 'string') return enValue;
      }
      const trValue = obj[`${field}_tr`];
      return typeof trValue === 'string' ? trValue : '';
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, getLocalized }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Ana Provider - Suspense ile sarmalanmış
export function LanguageProvider({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <LanguageProviderInner>{children}</LanguageProviderInner>
    </Suspense>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
