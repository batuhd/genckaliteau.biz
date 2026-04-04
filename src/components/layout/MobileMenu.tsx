'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/language-context';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: { key: string; href: string }[];
}

export function MobileMenu({ isOpen, onClose, navItems }: MobileMenuProps) {
  const pathname = usePathname();
  const { t, lang } = useLanguage();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in Drawer */}
      <div
        className={`fixed top-0 right-0 z-[70] h-full w-72 bg-bg shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="font-heading font-bold text-primary-dark">
            Menü
          </span>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-bg-alt transition-colors"
            aria-label="Menüyü kapat"
            id="mobile-menu-close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const href = lang === 'en' ? `${item.href}?lang=en` : item.href;
            return (
              <Link
                key={item.key}
                href={href}
                onClick={onClose}
                className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                  ${
                    isActive(item.href)
                      ? 'bg-primary-dark/5 text-primary-dark border-l-3 border-accent-gold'
                      : 'text-text-secondary hover:bg-bg-alt hover:text-primary-dark'
                  }
                `}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
