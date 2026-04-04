'use client';

import { useLanguage } from '@/context/language-context';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
}

export function LanguageSwitcher({ variant = 'light' }: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();

  const isDark = variant === 'dark';

  return (
    <div
      className={`flex items-center rounded-lg overflow-hidden ${
        isDark ? 'border border-white/20' : 'border border-border'
      }`}
      id="language-switcher"
    >
      <button
        onClick={() => setLang('tr')}
        className={`px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
          lang === 'tr'
            ? isDark 
              ? 'bg-[#E31837] text-white' 
              : 'bg-primary-dark text-white'
            : isDark
              ? 'text-white/70 hover:text-white hover:bg-white/10'
              : 'text-text-secondary hover:text-primary-dark hover:bg-bg-alt'
        }`}
        aria-label="Türkçe"
      >
        TR
      </button>
      <button
        onClick={() => setLang('en')}
        className={`px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
          lang === 'en'
            ? isDark 
              ? 'bg-[#E31837] text-white' 
              : 'bg-primary-dark text-white'
            : isDark
              ? 'text-white/70 hover:text-white hover:bg-white/10'
              : 'text-text-secondary hover:text-primary-dark hover:bg-bg-alt'
        }`}
        aria-label="English"
      >
        EN
      </button>
    </div>
  );
}
