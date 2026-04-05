import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isPageAccessible } from '@/lib/page-access';
import { ArrowLeft, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import type { Announcement } from '@/types';
import type { Metadata } from 'next';

export const revalidate = 60;

// Dinamik metadata oluştur
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  try {
    const { slug } = await params;
    const supabase = await createClient();
    const { data: announcement } = await supabase
      .from('announcements')
      .select('title_tr, title_en, excerpt_tr, excerpt_en, image_url')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();
    
    if (!announcement) {
      return {
        title: 'Duyuru Bulunamadı | Altınbaş GKÜ',
      };
    }
    
    return {
      title: `${announcement.title_tr} | Altınbaş GKÜ`,
      description: announcement.excerpt_tr || '',
      openGraph: {
        title: announcement.title_tr,
        description: announcement.excerpt_tr || '',
        images: announcement.image_url ? [announcement.image_url] : undefined,
      },
    };
  } catch {
    return {
      title: 'Duyuru | Altınbaş GKÜ',
    };
  }
}

// Build-time static generation için tüm duyuru slug'larını üret
export async function generateStaticParams() {
  try {
    const supabase = await createClient();
    const { data: announcements } = await supabase
      .from('announcements')
      .select('slug')
      .eq('is_published', true);
    
    return (announcements || []).map((announcement) => ({
      slug: announcement.slug,
    }));
  } catch (error) {
    console.error('Error generating static params for announcements:', error);
    return [];
  }
}

const translations = {
  tr: {
    back: 'Tüm Duyurular',
    published: 'Yayınlanma',
    category: 'Kategori',
    notFound: 'Duyuru bulunamadı',
  },
  en: {
    back: 'All Announcements',
    published: 'Published',
    category: 'Category',
    notFound: 'Announcement not found',
  },
};

async function getAnnouncement(slug: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('announcements')
      .select('id, title_tr, title_en, slug, content_tr, content_en, excerpt_tr, excerpt_en, image_url, published_at, category, created_at')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (error || !data) return null;
    return data as Announcement;
  } catch (error) {
    console.error('Error fetching announcement:', error);
    return null;
  }
}

async function getRecentAnnouncements(currentSlug: string, limit: number = 3) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('announcements')
      .select('id, title_tr, title_en, slug, excerpt_tr, excerpt_en, image_url, published_at, category')
      .eq('is_published', true)
      .neq('slug', currentSlug)
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []) as Announcement[];
  } catch (error) {
    console.error('Error fetching recent announcements:', error);
    return [];
  }
}

export default async function AnnouncementDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  // Sayfa erişim kontrolü - duyurular kapatıldıysa slug sayfaları da erişilemez
  const accessCheck = await isPageAccessible('/duyurular');
  if (!accessCheck.accessible) {
    notFound();
  }

  const { slug } = await params;
  const searchParamsData = await searchParams;
  const lang = searchParamsData.lang === 'en' ? 'en' : 'tr';
  const t = translations[lang];
  const langParam = lang === 'en' ? '?lang=en' : '';

  const announcement = await getAnnouncement(slug);
  const recentAnnouncements = await getRecentAnnouncements(slug);

  if (!announcement) {
    notFound();
  }

  const title = lang === 'tr' ? announcement.title_tr : (announcement.title_en || announcement.title_tr);
  const content = lang === 'tr' ? announcement.content_tr : (announcement.content_en || announcement.content_tr);
  const date = new Date(announcement.published_at || announcement.created_at);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return {
      day: d.getDate(),
      month: d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' }),
      year: d.getFullYear(),
      full: d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      }),
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero with Image */}
      <section className="relative">
        {announcement.image_url ? (
          <div className="relative h-[400px] lg:h-[500px]">
                            <Image
                              src={announcement.image_url}
                              alt={title}
                              fill
                              className="object-cover"
                              priority
                              sizes="100vw"
                            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A4A] via-[#1B2A4A]/50 to-transparent" />
          </div>
        ) : (
          <div className="h-[300px] lg:h-[400px] bg-gradient-to-br from-[#1B2A4A] to-[#003366]" />
        )}
        
        <div className="absolute bottom-0 left-0 right-0">
          <div className="container-altinbas pb-12">
            {/* Back Button */}
            <Link href={`/duyurular${langParam}`}>
              <Button 
                variant="outline" 
                className="mb-6 bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.back}
              </Button>
            </Link>
            
            {/* Date Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#E31837] text-white rounded-full text-sm font-medium mb-4">
              <Calendar className="w-4 h-4" />
              {date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
            
            {/* Title */}
            <h1 className="font-heading font-bold text-3xl lg:text-5xl text-white max-w-4xl leading-tight">
              {title}
            </h1>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container-altinbas">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <article className="bg-white rounded-2xl shadow-sm p-8 lg:p-12">
                <MarkdownRenderer content={content} />
              </article>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Info Card */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="font-heading font-bold text-lg text-[#1B2A4A] mb-4 pb-4 border-b border-gray-100">
                  {lang === 'tr' ? 'Duyuru Bilgileri' : 'Announcement Info'}
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#E31837]/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-[#E31837]" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{t.published}</p>
                      <p className="font-medium text-[#1B2A4A]">
                        {date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  
                  {announcement.category && (
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#C9A227]/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-[#C9A227] font-bold text-lg">#</span>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">{t.category}</p>
                        <p className="font-medium text-[#1B2A4A]">{announcement.category}</p>
                      </div>
                    </div>
                  )}
                </div>
                
              </div>

              {/* Recent Announcements */}
              {recentAnnouncements.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="font-heading font-bold text-lg text-[#1B2A4A] mb-4 pb-4 border-b border-gray-100">
                    {lang === 'tr' ? 'Son Duyurular' : 'Recent Announcements'}
                  </h3>
                  <div className="space-y-4">
                    {recentAnnouncements.map((item) => {
                      const itemDate = formatDate(item.published_at || item.created_at);
                      return (
                        <Link
                          key={item.id}
                          href={`/duyurular/${item.slug}${langParam}`}
                          className="group block"
                        >
                          <div className="flex gap-4">
                            <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                              {item.image_url ? (
                                <Image
                                  src={item.image_url}
                                  alt={lang === 'tr' ? item.title_tr : (item.title_en || item.title_tr)}
                                  width={64}
                                  height={64}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-[#1B2A4A] to-[#003366] flex items-center justify-center">
                                  <span className="text-white text-xs font-bold">
                                    {itemDate?.day}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-[#1B2A4A] group-hover:text-[#E31837] transition-colors line-clamp-2 text-sm">
                                {lang === 'tr' ? item.title_tr : (item.title_en || item.title_tr)}
                              </h4>
                              {itemDate && (
                                <p className="text-xs text-gray-500 mt-1">
                                  {itemDate.full}
                                </p>
                              )}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
