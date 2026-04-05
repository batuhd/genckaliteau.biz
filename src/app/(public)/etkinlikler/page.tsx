import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isPageAccessible } from '@/lib/page-access';
import { Calendar, ChevronRight, Clock, MapPin, CalendarDays, Sparkles, ArrowRight } from 'lucide-react';
import type { Event } from '@/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Etkinlikler',
  description: 'Altınbaş Genç Kalite Kulübü etkinlikleri ve etkinlik takvimi. Yaklaşan etkinliklerimiz, seminerler ve workshoplarımız hakkında bilgi alın.',
  keywords: ['etkinlikler', 'etkinlik takvimi', 'seminerler', 'workshop', 'Altınbaş', 'Genç Kalite Kulübü'],
  alternates: {
    canonical: '/etkinlikler',
    languages: {
      'tr': '/etkinlikler',
      'en': '/etkinlikler?lang=en',
    },
  },
  openGraph: {
    title: 'Etkinlikler | Altınbaş Genç Kalite Kulübü',
    description: 'Yaklaşan etkinliklerimiz ve etkinlik takvimi.',
    url: '/etkinlikler',
    type: 'website',
  },
};

export const revalidate = 60;

const translations = {
  tr: {
    title: 'Etkinlikler',
    subtitle: 'Yaklaşan etkinliklerimiz ve etkinlik takvimi',
    all: 'Tüm Etkinlikler',
    upcoming: 'Yaklaşan',
    past: 'Geçmiş',
    noEvents: 'Henüz etkinlik bulunmuyor.',
    viewDetails: 'Detayları Gör',
  },
  en: {
    title: 'Events',
    subtitle: 'Upcoming events and event calendar',
    all: 'All Events',
    upcoming: 'Upcoming',
    past: 'Past',
    noEvents: 'No events yet.',
    viewDetails: 'View Details',
  },
};

async function getEvents() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('events')
      .select('id, title_tr, title_en, slug, description_tr, description_en, location, event_date, event_end_date, image_url, is_popup, created_at')
      .eq('is_published', true)
      .order('event_date', { ascending: true });

    if (error) throw error;
    return (data || []) as Event[];
  } catch (error) {
    console.error('Error fetching events:', error);
    return [];
  }
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  // Sayfa erişim kontrolü
  const accessCheck = await isPageAccessible('/etkinlikler');
  if (!accessCheck.accessible) {
    notFound();
  }

  const params = await searchParams;
  const lang = params.lang === 'en' ? 'en' : 'tr';
  const events = await getEvents();
  const t = translations[lang];
  const langParam = lang === 'en' ? '?lang=en' : '';

  // Split events into upcoming and past
  const now = new Date();
  const upcomingEvents = events.filter(e => new Date(e.event_date) >= now);
  const pastEvents = events.filter(e => new Date(e.event_date) < now);

  // Get featured (next) event
  const featuredEvent = upcomingEvents[0];
  const otherUpcoming = upcomingEvents.slice(1);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { month: 'short' }),
      year: date.getFullYear(),
      time: date.toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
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
              <CalendarDays className="w-4 h-4" />
              <span>{upcomingEvents.length} {lang === 'tr' ? 'Yaklaşan Etkinlik' : 'Upcoming Events'}</span>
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
          {events.length > 0 ? (
            <div className="space-y-12">
              {/* Featured Upcoming Event */}
              {featuredEvent && (
                <div>
                  <h2 className="font-heading font-bold text-2xl text-[#1B2A4A] mb-6">
                    {lang === 'tr' ? 'Sonraki Etkinlik' : 'Next Event'}
                  </h2>
                  <Link 
                    href={`/etkinlikler/${featuredEvent.slug}${langParam}`}
                    className="group block"
                  >
                    <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                      <div className="grid grid-cols-1 lg:grid-cols-2">
                        {/* Image */}
                        <div className="relative h-64 lg:h-auto">
                          {featuredEvent.image_url ? (
                            <Image
                              src={featuredEvent.image_url}
                              alt={lang === 'tr' ? featuredEvent.title_tr : (featuredEvent.title_en || featuredEvent.title_tr)}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                              sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#1B2A4A] to-[#003366] flex items-center justify-center">
                              <CalendarDays className="w-20 h-20 text-white/30" />
                            </div>
                          )}
                          <div className="absolute top-4 left-4 flex gap-2">
                            <span className="px-3 py-1 bg-[#E31837] text-white text-sm font-medium rounded-full">
                              {lang === 'tr' ? 'Yaklaşan' : 'Upcoming'}
                            </span>
                            {featuredEvent.is_popup && (
                              <span className="px-3 py-1 bg-[#C9A227] text-white text-sm font-medium rounded-full flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                {lang === 'tr' ? 'Özel' : 'Special'}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Content */}
                        <div className="p-8 lg:p-10 flex flex-col justify-center">
                          {(() => {
                            const date = formatDate(featuredEvent.event_date);
                            return (
                              <div className="flex items-center gap-4 mb-4">
                                <div className="flex items-center gap-2 text-[#E31837] font-medium">
                                  <Calendar className="w-4 h-4" />
                                  <span>{date.full}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-500">
                                  <Clock className="w-4 h-4" />
                                  <span>{date.time}</span>
                                </div>
                              </div>
                            );
                          })()}
                          
                          <h3 className="font-heading font-bold text-2xl lg:text-3xl text-[#1B2A4A] group-hover:text-[#E31837] transition-colors mb-4">
                            {lang === 'tr' ? featuredEvent.title_tr : (featuredEvent.title_en || featuredEvent.title_tr)}
                          </h3>
                          
                          {featuredEvent.location && (
                            <div className="flex items-center gap-2 text-gray-600 mb-4">
                              <MapPin className="w-4 h-4 text-[#C9A227]" />
                              <span>{featuredEvent.location}</span>
                            </div>
                          )}
                          
                          {featuredEvent.description_tr && (
                            <p className="text-gray-600 mb-6 line-clamp-3">
                              {lang === 'tr' ? featuredEvent.description_tr : (featuredEvent.description_en || featuredEvent.description_tr)}
                            </p>
                          )}
                          
                          <div className="flex items-center gap-2 text-[#E31837] font-medium group-hover:gap-3 transition-all">
                            <span>{t.viewDetails}</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              )}

              {/* Other Upcoming Events */}
              {otherUpcoming.length > 0 && (
                <div>
                  <h2 className="font-heading font-bold text-2xl text-[#1B2A4A] mb-6">
                    {lang === 'tr' ? 'Yaklaşan Etkinlikler' : 'Upcoming Events'}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {otherUpcoming.map((event) => {
                      const date = formatDate(event.event_date);
                      
                      return (
                        <Link
                          key={event.id}
                          href={`/etkinlikler/${event.slug}${langParam}`}
                          className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all hover:-translate-y-1"
                        >
                          {/* Date Badge */}
                          <div className="relative h-48 overflow-hidden">
                            {event.image_url ? (
                              <Image
                                src={event.image_url}
                                alt={lang === 'tr' ? event.title_tr : (event.title_en || event.title_tr)}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-[#1B2A4A] to-[#003366] flex items-center justify-center">
                                <CalendarDays className="w-12 h-12 text-white/30" />
                              </div>
                            )}
                            <div className="absolute top-4 left-4 bg-white rounded-lg p-2 text-center min-w-[60px]">
                              <div className="text-2xl font-bold text-[#1B2A4A]">{date.day}</div>
                              <div className="text-xs uppercase text-[#E31837] font-medium">{date.month}</div>
                            </div>
                          </div>
                          
                          {/* Content */}
                          <div className="p-6">
                            <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                              <Clock className="w-4 h-4" />
                              <span>{date.time}</span>
                            </div>
                            
                            <h3 className="font-semibold text-lg text-[#1B2A4A] group-hover:text-[#E31837] transition-colors line-clamp-2 mb-2">
                              {lang === 'tr' ? event.title_tr : (event.title_en || event.title_tr)}
                            </h3>
                            
                            {event.location && (
                              <div className="flex items-center gap-1 text-gray-500 text-sm">
                                <MapPin className="w-3 h-3" />
                                <span className="truncate">{event.location}</span>
                              </div>
                            )}
                            
                            <div className="flex items-center gap-1 text-[#E31837] text-sm font-medium mt-4 group-hover:gap-2 transition-all">
                              <span>{t.viewDetails}</span>
                              <ChevronRight className="w-4 h-4" />
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Past Events */}
              {pastEvents.length > 0 && (
                <div>
                  <h2 className="font-heading font-bold text-2xl text-[#1B2A4A] mb-6">
                    {lang === 'tr' ? 'Geçmiş Etkinlikler' : 'Past Events'}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pastEvents.slice(0, 6).map((event) => {
                      const date = formatDate(event.event_date);
                      
                      return (
                        <Link
                          key={event.id}
                          href={`/etkinlikler/${event.slug}${langParam}`}
                          className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all hover:-translate-y-1 opacity-75 hover:opacity-100"
                        >
                          <div className="relative h-40 overflow-hidden">
                            {event.image_url ? (
                              <Image
                                src={event.image_url}
                                alt={lang === 'tr' ? event.title_tr : (event.title_en || event.title_tr)}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-500 grayscale group-hover:grayscale-0"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <CalendarDays className="w-10 h-10 text-gray-400" />
                              </div>
                            )}
                          </div>
                          
                          <div className="p-5">
                            <div className="text-sm text-gray-400 mb-2">
                              {date.full}
                            </div>
                            
                            <h3 className="font-semibold text-[#1B2A4A] group-hover:text-[#E31837] transition-colors line-clamp-2">
                              {lang === 'tr' ? event.title_tr : (event.title_en || event.title_tr)}
                            </h3>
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
                <CalendarDays className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="font-heading font-bold text-xl text-[#1B2A4A] mb-2">
                {t.noEvents}
              </h3>
              <p className="text-gray-500">
                {lang === 'tr' ? 'Yakında yeni etkinlikler eklenecek.' : 'New events will be added soon.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
