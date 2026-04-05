import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isPageAccessible } from '@/lib/page-access';
import { ArrowLeft, Calendar, Clock, MapPin, CalendarDays, Sparkles, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import type { Event } from '@/types';
import type { Metadata } from 'next';

export const revalidate = 60;

// Dinamik metadata oluştur
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  try {
    const { slug } = await params;
    const supabase = await createClient();
    const { data: event } = await supabase
      .from('events')
      .select('title_tr, title_en, description_tr, description_en, image_url, location')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();
    
    if (!event) {
      return {
        title: 'Etkinlik Bulunamadı | Altınbaş GKÜ',
      };
    }
    
    return {
      title: `${event.title_tr} | Altınbaş GKÜ`,
      description: event.description_tr?.substring(0, 160) || '',
      openGraph: {
        title: event.title_tr,
        description: event.description_tr?.substring(0, 160) || '',
        images: event.image_url ? [event.image_url] : undefined,
      },
    };
  } catch {
    return {
      title: 'Etkinlik | Altınbaş GKÜ',
    };
  }
}

// Build-time static generation için tüm etkinlik slug'larını üret
export async function generateStaticParams() {
  try {
    const supabase = await createClient();
    const { data: events } = await supabase
      .from('events')
      .select('slug')
      .eq('is_published', true);
    
    return (events || []).map((event) => ({
      slug: event.slug,
    }));
  } catch (error) {
    console.error('Error generating static params for events:', error);
    return [];
  }
}

const translations = {
  tr: {
    back: 'Tüm Etkinlikler',
    date: 'Tarih',
    time: 'Saat',
    location: 'Konum',
    notFound: 'Etkinlik bulunamadı',
    upcoming: 'Yaklaşan',
    past: 'Geçmiş',
    specialEvent: 'Özel Etkinlik',
  },
  en: {
    back: 'All Events',
    date: 'Date',
    time: 'Time',
    location: 'Location',
    notFound: 'Event not found',
    upcoming: 'Upcoming',
    past: 'Past',
    specialEvent: 'Special Event',
  },
};

async function getEvent(slug: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('events')
      .select('id, title_tr, title_en, slug, description_tr, description_en, location, event_date, event_end_date, image_url, registration_link, is_popup, created_at')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (error || !data) return null;
    return data as Event;
  } catch (error) {
    console.error('Error fetching event:', error);
    return null;
  }
}

async function getUpcomingEvents(currentSlug: string, limit: number = 3) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('events')
      .select('id, title_tr, title_en, slug, description_tr, description_en, location, event_date, event_end_date, image_url')
      .eq('is_published', true)
      .neq('slug', currentSlug)
      .gte('event_date', new Date().toISOString())
      .order('event_date', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return (data || []) as Event[];
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    return [];
  }
}

export default async function EventDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  // Sayfa erişim kontrolü - etkinlikler kapatıldıysa slug sayfaları da erişilemez
  const accessCheck = await isPageAccessible('/etkinlikler');
  if (!accessCheck.accessible) {
    notFound();
  }

  const { slug } = await params;
  const searchParamsData = await searchParams;
  const lang = searchParamsData.lang === 'en' ? 'en' : 'tr';
  const t = translations[lang];
  const langParam = lang === 'en' ? '?lang=en' : '';

  const event = await getEvent(slug);
  const upcomingEvents = await getUpcomingEvents(slug);

  if (!event) {
    notFound();
  }

  const title = lang === 'tr' ? event.title_tr : (event.title_en || event.title_tr);
  const description = lang === 'tr' ? event.description_tr : (event.description_en || event.description_tr);
  const date = new Date(event.event_date);
  const isUpcoming = date > new Date();

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return {
      day: d.getDate(),
      month: d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' }),
      year: d.getFullYear(),
      time: d.toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      full: d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      }),
    };
  };

  const eventDate = formatDate(event.event_date);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero with Image */}
      <section className="relative">
        {event.image_url ? (
          <div className="relative h-[400px] lg:h-[500px]">
                            <Image
                              src={event.image_url}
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
            <Link href={`/etkinlikler${langParam}`}>
              <Button 
                variant="outline" 
                className="mb-6 bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.back}
              </Button>
            </Link>
            
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                isUpcoming 
                  ? 'bg-[#C9A227] text-white' 
                  : 'bg-gray-500 text-white'
              }`}>
                <CalendarDays className="w-4 h-4" />
                {isUpcoming ? t.upcoming : t.past}
              </div>
              {event.is_popup && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#E31837] text-white rounded-full text-sm font-medium">
                  <Sparkles className="w-4 h-4" />
                  {t.specialEvent}
                </div>
              )}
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
                <MarkdownRenderer content={description} />
              </article>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Info Card */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="font-heading font-bold text-lg text-[#1B2A4A] mb-4 pb-4 border-b border-gray-100">
                  {lang === 'tr' ? 'Etkinlik Detayları' : 'Event Details'}
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#E31837]/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-[#E31837]" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{t.date}</p>
                      <p className="font-medium text-[#1B2A4A]">{eventDate.full}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#003366]/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-[#003366]" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{t.time}</p>
                      <p className="font-medium text-[#1B2A4A]">{eventDate.time}</p>
                    </div>
                  </div>
                  
                  {event.location && (
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#C9A227]/10 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-[#C9A227]" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">{t.location}</p>
                        <p className="font-medium text-[#1B2A4A]">{event.location}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Registration Button */}
                {event.registration_link && isUpcoming && (
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <a 
                      href={event.registration_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#E31837] hover:bg-[#C41230] text-white font-medium rounded-xl transition-colors"
                    >
                      <span>{lang === 'tr' ? 'Başvuru Yap' : 'Register Now'}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>

              {/* Upcoming Events */}
              {upcomingEvents.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="font-heading font-bold text-lg text-[#1B2A4A] mb-4 pb-4 border-b border-gray-100">
                    {lang === 'tr' ? 'Diğer Yaklaşan Etkinlikler' : 'Other Upcoming Events'}
                  </h3>
                  <div className="space-y-4">
                    {upcomingEvents.map((item) => {
                      const itemDate = formatDate(item.event_date);
                      return (
                        <Link
                          key={item.id}
                          href={`/etkinlikler/${item.slug}${langParam}`}
                          className="group block"
                        >
                          <div className="flex gap-4">
                            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#1B2A4A] to-[#003366] flex-shrink-0 flex flex-col items-center justify-center text-white">
                              <span className="text-lg font-bold">{itemDate.day}</span>
                              <span className="text-xs uppercase">{itemDate.month}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-[#1B2A4A] group-hover:text-[#E31837] transition-colors line-clamp-2 text-sm">
                                {lang === 'tr' ? item.title_tr : (item.title_en || item.title_tr)}
                              </h4>
                              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                <span>{itemDate.time}</span>
                              </div>
                              {item.location && (
                                <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                                  <MapPin className="w-3 h-3" />
                                  <span className="truncate">{item.location}</span>
                                </div>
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
