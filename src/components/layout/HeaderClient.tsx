'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, Megaphone, Calendar, Image as ImageIcon, Users, Home, FileText, Mail, HelpCircle } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';

// İkon mapping
const iconMap: Record<string, React.ElementType> = {
  home: Home,
  announcements: Megaphone,
  events: Calendar,
  gallery: ImageIcon,
  faq: HelpCircle,
  team: Users,
  about: FileText,
  contact: Mail,
};

interface NavItemData {
  id: string;
  title_tr: string;
  title_en: string | null;
  icon: string;
  link: string;
  order_index: number;
}

interface NavItem {
  key: string;
  href: string;
  label_tr: string;
  label_en: string;
  icon: React.ElementType;
}

interface HeaderClientProps {
  initialNavData: NavItemData[];
}

// Varsayılan nav items
const defaultNavItems: NavItem[] = [
  { key: 'nav.home', href: '/', label_tr: 'Anasayfa', label_en: 'Home', icon: Home },
  { key: 'nav.announcements', href: '/duyurular', label_tr: 'Duyurular', label_en: 'Announcements', icon: Megaphone },
  { key: 'nav.events', href: '/etkinlikler', label_tr: 'Etkinlikler', label_en: 'Events', icon: Calendar },
  { key: 'nav.gallery', href: '/galeri', label_tr: 'Galeri', label_en: 'Gallery', icon: ImageIcon },
  { key: 'nav.about', href: '/hakkimizda', label_tr: 'Hakkımızda', label_en: 'About', icon: FileText },
  { key: 'nav.contact', href: '/iletisim', label_tr: 'İletişim', label_en: 'Contact', icon: Mail },
];

export function HeaderClient({ initialNavData }: HeaderClientProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { lang } = useLanguage();

  // Sunucudan gelen veriyi nav items'a dönüştür
  const navItems: NavItem[] = initialNavData.length > 0
    ? initialNavData.map((link) => ({
        key: `nav.${link.id}`,
        href: link.link,
        label_tr: link.title_tr,
        label_en: link.title_en || link.title_tr,
        icon: iconMap[link.icon] || Home,
      }))
    : defaultNavItems;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const getHref = (href: string) => {
    return lang === 'en' ? `${href}?lang=en` : href;
  };

  // Admin sayfalarında header gösterme
  if (pathname.startsWith('/admin')) return null;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-[#1B2A4A]/98 shadow-lg backdrop-blur-md' 
            : 'bg-[#1B2A4A]'
        }`}
      >
        <nav className="container-altinbas">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo - Sadece görsel */}
            <Link
              href={getHref('/')}
              className="flex items-center gap-3 group"
            >
              <div className="relative w-12 h-12">
                <Image
                  src="/images/logo.png"
                  alt="Genç Kalite Kulübü Logo"
                  fill
                  className="brightness-0 invert transition-transform duration-300 group-hover:scale-105 object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.key}
                    href={getHref(item.href)}
                    className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-md
                      ${active
                        ? 'text-white bg-white/10'
                        : 'text-white/80 hover:text-white hover:bg-white/5'
                      }
                    `}
                  >
                    {lang === 'tr' ? item.label_tr : item.label_en}
                    {active && (
                      <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#E31837] rounded-full" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Sağ taraf: Dil + Hamburger */}
            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <LanguageSwitcher variant="dark" />
              </div>
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Menüyü aç"
              >
                <Menu className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      <div className="h-16 lg:h-20" />

      {/* Mobil Menü */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-[#1B2A4A] shadow-2xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <span className="text-white font-heading font-bold">
                  {lang === 'tr' ? 'Menü' : 'Menu'}
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4">
                {navItems.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.key}
                      href={getHref(item.href)}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-colors
                        ${active
                          ? 'bg-[#E31837] text-white'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }
                      `}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">
                        {lang === 'tr' ? item.label_tr : item.label_en}
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="p-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-white/60 text-sm">
                    {lang === 'tr' ? 'Dil:' : 'Language:'}
                  </span>
                  <LanguageSwitcher variant="dark" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
