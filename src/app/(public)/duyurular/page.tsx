import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isPageAccessible } from '@/lib/page-access';
import { Megaphone, Calendar, ChevronRight, ArrowRight } from 'lucide-react';
import type { Announcement } from '@/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Duyurular',
  description: 'Altınbaş Genç Kalite Kulübü\'nden son haberler, duyurular ve güncellemeler. Kulüp etkinliklerimiz ve projelerimiz hakkında bilgi alın.',
  keywords: ['duyurular', 'haberler', 'Altınbaş', 'Genç Kalite Kulübü', 'güncellemeler'],
  alternates: {
    canonical: '/duyurular',
    languages: {
      'tr': '/duyurular',
      'en': '/duyurular?lang=en',
    },
  },
  openGraph: {
    title: 'Duyurular | Altınbaş Genç Kalite Kulübü',
    description: 'Kulübümüzden son haberler ve duyurular.',
    url: '/duyurular',
    type: 'website',
  },
};

export const revalidate = 60;

const translations = {
  tr: {
    title: 'Duyurular',
    subtitle: 'Kulübümüzden son haberler ve duyurular',
    all: 'Tüm Duyurular',
    noAnnouncements: 'Henüz duyuru bulunmuyor.',
    readMore: 'Devamını Oku',
    latest: 'Son Duyurular',
  },
  en: {
    title: 'Announcements',
    subtitle: 'Latest news and announcements from our club',
    all: 'All Announcements',
    noAnnouncements: 'No announcements yet.',
    readMore: 'Read More',
    latest: 'Latest Announcements',
  },
};

async function getAnnouncements() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('announcements')
      .select('id, title_tr, title_en, slug, excerpt_tr, excerpt_en, content_tr, content_en, image_url, published_at, category, created_at')
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (error) throw error;
    return (data || []) as Announcement[];
  } catch (error) {
    console.error('Error fetching announcements:', error);
    return [];
  }
}

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  // Sayfa erişim kontrolü
  const accessCheck = await isPageAccessible('/duyurular');
  if (!accessCheck.accessible) {
    notFound();
  }

  const params = await searchParams;
  const lang = params.lang === 'en' ? 'en' : 'tr';
  const announcements = await getAnnouncements();
  const t = translations[lang];
  const langParam = lang === 'en' ? '?lang=en' : '';

  // Get featured (latest) announcement
  const featuredAnnouncement = announcements[0];
  const otherAnnouncements = announcements.slice(1);

  // Extract unique years for sidebar
  const years = [...new Set(announcements.map(a => 
    new Date(a.published_at || a.created_at).getFullYear()
  ))].sort((a, b) => b - a);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' }),
      year: date.getFullYear(),
      full: date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      }),
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero - Altınbaş Style */}
      <section className="relative bg-gradient-to-br from-[#1B2A4A] via-[#003366] to-[#1E4D8C] py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')]" />
        </div>
        <div className="container-altinbas relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur rounded-full text-white/90 text-sm mb-6">
              <Megaphone className="w-4 h-4" />
              <span>{t.latest}</span>
            </div>
            <h1 className="font-heading font-bold text-4xl lg:text-6xl text-white mb-4">
              {t.title}
            </h1>
            <p className="text-xl text-white/80 max-w-2xl">
              {t.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container-altinbas">
          {announcements.length > 0 ? (
            <div className="space-y-8">
              {/* Featured Announcement */}
              {featuredAnnouncement && (
                <Link 
                  href={`/duyurular/${featuredAnnouncement.slug}${langParam}`}
                  className="group block"
                >
                  <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                      {/* Image */}
                      <div className="relative h-64 lg:h-auto">
                        {featuredAnnouncement.image_url ? (
                          <Image
                            src={featuredAnnouncement.image_url}
                            alt={lang === 'tr' ? featuredAnnouncement.title_tr : (featuredAnnouncement.title_en || featuredAnnouncement.title_tr)}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#1B2A4A] to-[#003366] flex items-center justify-center">
                            <Megaphone className="w-20 h-20 text-white/30" />
                          </div>
                        )}
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 bg-[#E31837] text-white text-sm font-medium rounded-full">
                            {lang === 'tr' ? 'Son Duyuru' : 'Latest'}
                          </span>
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="p-8 lg:p-10 flex flex-col justify-center">
                        {(() => {
                          const date = formatDate(featuredAnnouncement.published_at || featuredAnnouncement.created_at);
                          return date ? (
                            <div className="flex items-center gap-2 text-[#E31837] font-medium mb-4">
                              <Calendar className="w-4 h-4" />
                              <span>{date.full}</span>
                            </div>
                          ) : null;
                        })()}
                        
                        <h2 className="font-heading font-bold text-2xl lg:text-3xl text-[#1B2A4A] group-hover:text-[#E31837] transition-colors mb-4">
                          {lang === 'tr' ? featuredAnnouncement.title_tr : (featuredAnnouncement.title_en || featuredAnnouncement.title_tr)}
                        </h2>
                        
                        {featuredAnnouncement.excerpt_tr && (
                          <p className="text-gray-600 text-lg mb-6 line-clamp-3">
                            {lang === 'tr' ? featuredAnnouncement.excerpt_tr : (featuredAnnouncement.excerpt_en || featuredAnnouncement.excerpt_tr)}
                          </p>
                        )}
                        
                        <div className="flex items-center gap-2 text-[#E31837] font-medium group-hover:gap-3 transition-all">
                          <span>{t.readMore}</span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              )}

              {/* Other Announcements Grid */}
              {otherAnnouncements.length > 0 && (
                <div>
                  <h2 className="font-heading font-bold text-2xl text-[#1B2A4A] mb-6">
                    {t.all}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {otherAnnouncements.map((item) => {
                      const date = formatDate(item.published_at || item.created_at);
                      
                      return (
                        <Link
                          key={item.id}
                          href={`/duyurular/${item.slug}${langParam}`}
                          className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all hover:-translate-y-1"
                        >
                          {/* Image */}
                          <div className="relative h-48 overflow-hidden">
                            {item.image_url ? (
                              <Image
                                src={item.image_url}
                                alt={lang === 'tr' ? item.title_tr : (item.title_en || item.title_tr)}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-[#1B2A4A] to-[#003366] flex items-center justify-center">
                                <Megaphone className="w-12 h-12 text-white/30" />
                              </div>
                            )}
                          </div>
                          
                          {/* Content */}
                          <div className="p-6">
                            {date && (
                              <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                                <Calendar className="w-4 h-4" />
                                <span>{date.full}</span>
                              </div>
                            )}
                            
                            <h3 className="font-semibold text-lg text-[#1B2A4A] group-hover:text-[#E31837] transition-colors line-clamp-2 mb-2">
                              {lang === 'tr' ? item.title_tr : (item.title_en || item.title_tr)}
                            </h3>
                            
                            {item.excerpt_tr && (
                              <p className="text-gray-500 text-sm line-clamp-2">
                                {lang === 'tr' ? item.excerpt_tr : (item.excerpt_en || item.excerpt_tr)}
                              </p>
                            )}
                            
                            <div className="flex items-center gap-1 text-[#E31837] text-sm font-medium mt-4 group-hover:gap-2 transition-all">
                              <span>{t.readMore}</span>
                              <ChevronRight className="w-4 h-4" />
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
                <Megaphone className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="font-heading font-bold text-xl text-[#1B2A4A] mb-2">
                {t.noAnnouncements}
              </h3>
              <p className="text-gray-500">
                {lang === 'tr' ? 'Yakında yeni duyurular eklenecek.' : 'New announcements will be added soon.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
