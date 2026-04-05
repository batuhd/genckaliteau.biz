'use client';

import Link from 'next/link';
import { Megaphone, Calendar, Image, Users, Home, Phone } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

interface QuickLink {
  id: string;
  title_tr: string;
  title_en: string | null;
  icon: 'announcements' | 'events' | 'gallery' | 'about' | 'contact' | 'team' | 'home' | string;
  link: string;
  order_index: number;
}

interface QuickLinksProps {
  links: QuickLink[];
}

const iconMap = {
  announcements: Megaphone,
  events: Calendar,
  gallery: Image,
  about: Users,
  contact: Phone,
  team: Users,
  home: Home,
};

const colorMap = {
  announcements: 'from-blue-500/20 to-blue-600/20 text-blue-600',
  events: 'from-purple-500/20 to-purple-600/20 text-purple-600',
  gallery: 'from-green-500/20 to-green-600/20 text-green-600',
  about: 'from-orange-500/20 to-orange-600/20 text-orange-600',
  contact: 'from-pink-500/20 to-pink-600/20 text-pink-600',
  team: 'from-cyan-500/20 to-cyan-600/20 text-cyan-600',
  home: 'from-red-500/20 to-red-600/20 text-red-600',
};

export function QuickLinks({ links }: QuickLinksProps) {
  const { lang } = useLanguage();

  if (links.length === 0) {
    return null;
  }

  const sortedLinks = [...links].sort((a, b) => a.order_index - b.order_index);
  const getHref = (href: string) => {
    return lang === 'en' ? `${href}?lang=en` : href;
  };

  return (
    <section className="py-12 lg:py-16 bg-bg">
      <div className="container-altinbas">
        {/* Section Title */}
        <div className="text-center mb-10">
          <h2 className="font-heading font-bold text-2xl lg:text-3xl text-[#1B2A4A] mb-2">
            {lang === 'tr' ? 'Hızlı Erişim' : 'Quick Access'}
          </h2>
          <p className="text-[#4A5568]">
            {lang === 'tr' ? 'En çok ziyaret edilen sayfalar' : 'Most visited pages'}
          </p>
        </div>

        {/* Quick Link Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
          {sortedLinks.map((link) => {
            const iconKey = link.icon as keyof typeof iconMap;
            const Icon = iconMap[iconKey] || Home;
            const colorClass = colorMap[iconKey] || colorMap.home;
            
            return (
              <Link
                key={link.id}
                href={getHref(link.link)}
                className="quick-link-card group rounded-xl p-6 lg:p-8 flex flex-col items-center text-center transition-all duration-300"
              >
                {/* Icon Container */}
                <div className={`w-16 h-16 lg:w-20 lg:h-20 rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-8 h-8 lg:w-10 lg:h-10" />
                </div>
                
                {/* Title */}
                <h3 className="font-heading font-semibold text-[#1B2A4A] text-base lg:text-lg group-hover:text-[#E31837] transition-colors duration-300">
                  {lang === 'tr' ? link.title_tr : (link.title_en || link.title_tr)}
                </h3>
                
                {/* Arrow indicator */}
                <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-8 h-1 bg-[#E31837] rounded-full mx-auto" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
