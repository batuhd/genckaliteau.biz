import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  Megaphone,
  Camera,
  Users,
  Award,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/FadeIn";
import { createClient } from "@/lib/supabase/server";
import { HeroSlider } from "@/components/home/HeroSlider";
import { SponsorsCarousel } from "@/components/home/SponsorsCarousel";
import dynamic from "next/dynamic";

// Lazy load EventPopup - not critical for initial render
const EventPopupWrapper = dynamic(
  () => import("@/components/home/EventPopupWrapper"),
  {
    loading: () => null,
  },
);

import type { Announcement, Event, Album, SiteStats, Sponsor } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Altınbaş Genç Kalite Kulübü",
  description:
    "Altınbaş Üniversitesi Genç Kalite Kulübü — Kalite bilinci ve liderlik gelişimine katkı sağlıyoruz. Etkinlikler, duyurular ve daha fazlası.",
  keywords: [
    "Altınbaş",
    "Genç Kalite Kulübü",
    "Üniversite",
    "Kalite Yönetimi",
    "Etkinlikler",
    "Liderlik",
  ],
  alternates: {
    canonical: "/",
    languages: {
      tr: "/",
      en: "/?lang=en",
    },
  },
  openGraph: {
    title: "Altınbaş Genç Kalite Kulübü",
    description: "Kalite bilinci ve liderlik gelişimine katkı sağlıyoruz.",
    url: "/",
    siteName: "Altınbaş Genç Kalite Kulübü",
    locale: "tr_TR",
    type: "website",
  },
};

// ISR: Re-generate page every 5 minutes (300 seconds)
// This balances freshness with performance
export const revalidate = 300;

// Translations
const translations = {
  tr: {
    home: {
      about_summary_title: "Hakkımızda",
      latest_announcements: "Son Duyurular",
      upcoming_events: "Yaklaşan Etkinlikler",
      gallery_preview: "Galeriden Kareler",
      stats_members: "Üye",
      stats_events: "Etkinlik",
      stats_founded: "Kuruluş Yılı",
      view_all: "Tümünü Gör",
      read_more: "Devamını Oku",
    },
    footer: {
      description:
        "Altınbaş Üniversitesi bünyesinde faaliyet gösteren Genç Kalite Kulübü, kalite bilinci ve liderlik gelişimine katkı sağlamayı amaçlar.",
    },
  },
  en: {
    home: {
      about_summary_title: "About Us",
      latest_announcements: "Latest Announcements",
      upcoming_events: "Upcoming Events",
      gallery_preview: "From Gallery",
      stats_members: "Members",
      stats_events: "Events",
      stats_founded: "Founded",
      view_all: "View All",
      read_more: "Read More",
    },
    footer: {
      description:
        "The Young Quality Club, operating under Altinbas University, aims to contribute to quality awareness and leadership development.",
    },
  },
};

interface HeroSlide {
  id: string;
  title_tr: string | null;
  title_en: string | null;
  subtitle_tr: string | null;
  subtitle_en: string | null;
  image_url: string | null;
  media_type?: "image" | "video";
  video_url?: string | null;
  show_logo?: boolean;
  cta_text_tr: string | null;
  cta_text_en: string | null;
  cta_link: string | null;
  order_index: number;
}

async function getHomePageData() {
  try {
    const supabase = await createClient();

    const [
      { data: heroSlides },
      { data: announcements },
      { data: events },
      { data: albums },
      { data: settings },
      { data: siteInfo },
      { data: sponsors },
    ] = await Promise.all([
      // Hero slides
      supabase
        .from("hero_slides")
        .select(
          "id, title_tr, title_en, subtitle_tr, subtitle_en, image_url, media_type, video_url, show_logo, cta_text_tr, cta_text_en, cta_link, order_index",
        )
        .eq("is_active", true)
        .order("order_index", { ascending: true }),

      // Announcements
      supabase
        .from("announcements")
        .select(
          "id, title_tr, title_en, slug, excerpt_tr, excerpt_en, image_url, published_at, category",
        )
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(3),

      // Events
      supabase
        .from("events")
        .select(
          "id, title_tr, title_en, slug, description_tr, description_en, location, event_date, event_end_date, image_url",
        )
        .eq("is_published", true)
        .gte("event_date", new Date().toISOString())
        .order("event_date", { ascending: true })
        .limit(3),

      // Albums
      supabase
        .from("albums")
        .select("id, title_tr, title_en, slug, cover_image_url")
        .order("created_at", { ascending: false })
        .limit(6),

      // Stats
      supabase.from("site_settings").select("key, value").in("key", ["stats"]),

      // Footer description
      supabase.from("site_settings").select("key, value").in("key", ["footer"]),

      // Sponsors
      supabase
        .from("sponsors")
        .select("id, name, logo_url, website_url, order_index")
        .eq("is_active", true)
        .order("order_index", { ascending: true }),
    ]);

    const stats: SiteStats = settings?.find(
      (s: { key: string; value: SiteStats }) => s.key === "stats",
    )?.value || {
      member_count: 50,
      event_count: 20,
      founded_year: 2020,
    };

    interface FooterData {
      description_tr: string;
      description_en: string;
    }
    const footerData = siteInfo?.find(
      (s: { key: string; value: FooterData }) => s.key === "footer",
    )?.value || {
      description_tr: translations.tr.footer.description,
      description_en: translations.en.footer.description,
    };

    return {
      heroSlides: (heroSlides || []) as HeroSlide[],
      announcements: (announcements || []) as Announcement[],
      events: (events || []) as Event[],
      albums: (albums || []) as Album[],
      stats,
      footerData,
      sponsors: (sponsors || []) as Sponsor[],
      hasError: false,
    };
  } catch (error) {
    console.error("Homepage data fetch error:", error);
    return {
      heroSlides: [],
      announcements: [] as Announcement[],
      events: [] as Event[],
      albums: [] as Album[],
      stats: { member_count: 50, event_count: 20, founded_year: 2020 },
      footerData: {
        description_tr: translations.tr.footer.description,
        description_en: translations.en.footer.description,
      },
      sponsors: [] as Sponsor[],
      hasError: true,
    };
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const params = await searchParams;
  const lang = params.lang === "en" ? "en" : "tr";
  const {
    heroSlides,
    announcements,
    events,
    albums,
    stats,
    footerData,
    sponsors,
    hasError,
  } = await getHomePageData();
  const t = translations[lang];

  const langParam = lang === "en" ? "?lang=en" : "";

  // Fallback hero slides if none in database
  const displayHeroSlides =
    heroSlides.length > 0
      ? heroSlides
      : [
          {
            id: "default-1",
            title_tr: "Altınbaş Genç Kalite Kulübü",
            title_en: "Altinbas Young Quality Club",
            subtitle_tr: "Kaliteyi birlikte inşa ediyoruz",
            subtitle_en: "Building quality together",
            image_url:
              "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1920",
            cta_text_tr: "Keşfet",
            cta_text_en: "Explore",
            cta_link: "/hakkimizda",
            order_index: 0,
          },
        ];

  return (
    <>
      {/* Event Popup */}
      <EventPopupWrapper lang={lang} />

      {/* ═══ HERO SLIDER ═══ */}
      <HeroSlider slides={displayHeroSlides} autoPlayInterval={8000} />

      {/* ═══ HAKKIMIZDA ÖZET + İSTATİSTİKLER ═══ */}
      <section className="py-16 lg:py-20 bg-[#F7F9FC]" id="about-summary">
        <div className="container-altinbas">
          <FadeIn>
            <div className="max-w-3xl mx-auto text-center mb-12">
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#1B2A4A] mb-6">
                {t.home.about_summary_title}
              </h2>
              <p className="text-[#4A5568] text-lg leading-relaxed mb-8">
                {lang === "tr"
                  ? footerData.description_tr
                  : footerData.description_en || footerData.description_tr}
              </p>
              <Link href={`/hakkimizda${langParam}`}>
                <Button
                  variant="outline"
                  className="border-[#1B2A4A] text-[#1B2A4A] hover:bg-[#1B2A4A] hover:text-white"
                >
                  {t.home.read_more}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </FadeIn>

          {/* ═══ İSTATİSTİKLER (Sade arka plan) ═══ */}
          <FadeIn delay={0.2}>
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
                {[
                  {
                    value: `${stats.member_count}+`,
                    label: t.home.stats_members,
                    icon: Users,
                  },
                  {
                    value: `${stats.event_count}+`,
                    label: t.home.stats_events,
                    icon: Award,
                  },
                  {
                    value: String(stats.founded_year),
                    label: t.home.stats_founded,
                    icon: BookOpen,
                  },
                ].map((stat, i) => (
                  <div key={i} className="flex flex-col items-center py-6">
                    <stat.icon className="w-8 h-8 text-[#E31837] mb-3" />
                    <span className="font-heading font-extrabold text-4xl sm:text-5xl text-[#1B2A4A] mb-1">
                      {stat.value}
                    </span>
                    <span className="text-sm text-gray-500 uppercase tracking-wider">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══ SON DUYURULAR ═══ */}
      <section className="py-16 lg:py-20" id="latest-announcements">
        <div className="container-altinbas">
          <FadeIn>
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="font-heading font-bold text-3xl text-[#1B2A4A]">
                  {t.home.latest_announcements}
                </h2>
              </div>
              <Link
                href={`/duyurular${langParam}`}
                className="hidden sm:flex items-center gap-2 text-sm font-medium text-[#E31837] hover:text-[#C41230] transition-colors"
              >
                {t.home.view_all}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {announcements.length > 0
              ? announcements.map((item, index) => (
                  <StaggerItem key={item.id}>
                    <Link href={`/duyurular/${item.slug}${langParam}`}>
                      <Card className="h-full flex flex-col hover:shadow-lg transition-shadow card-hover">
                        {item.image_url ? (
                          <div className="h-44 relative rounded-lg mb-4 overflow-hidden">
                            <Image
                              src={item.image_url}
                              alt={
                                lang === "tr"
                                  ? item.title_tr
                                  : item.title_en || item.title_tr
                              }
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              loading={index < 2 ? "eager" : "lazy"}
                              priority={index === 0}
                            />
                          </div>
                        ) : (
                          <div className="h-44 bg-gradient-to-br from-[#1B2A4A]/5 to-[#E31837]/10 rounded-lg mb-4 flex items-center justify-center">
                            <Megaphone className="w-10 h-10 text-[#1B2A4A]/30" />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-xs text-[#718096] mb-2">
                            {new Date(
                              item.published_at || item.created_at,
                            ).toLocaleDateString(
                              lang === "tr" ? "tr-TR" : "en-US",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              },
                            )}
                          </p>
                          <h3 className="font-heading font-semibold text-[#1B2A4A] mb-2">
                            {lang === "tr"
                              ? item.title_tr
                              : item.title_en || item.title_tr}
                          </h3>
                          <p className="text-sm text-[#4A5568] line-clamp-2">
                            {lang === "tr"
                              ? item.excerpt_tr || item.content_tr.slice(0, 150)
                              : (
                                  item.excerpt_en ||
                                  item.excerpt_tr ||
                                  item.content_en ||
                                  item.content_tr
                                ).slice(0, 150)}
                            ...
                          </p>
                        </div>
                      </Card>
                    </Link>
                  </StaggerItem>
                ))
              : // Placeholder data
                [1, 2, 3].map((i) => (
                  <StaggerItem key={i}>
                    <Card className="h-full flex flex-col">
                      <div className="h-44 bg-gradient-to-br from-[#1B2A4A]/5 to-[#E31837]/10 rounded-lg mb-4 flex items-center justify-center">
                        <Megaphone className="w-10 h-10 text-[#1B2A4A]/30" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-[#718096] mb-2">
                          {lang === "tr"
                            ? `${i} Nisan 2026`
                            : `April ${i}, 2026`}
                        </p>
                        <h3 className="font-heading font-semibold text-[#1B2A4A] mb-2">
                          {lang === "tr"
                            ? `Örnek Duyuru ${i}`
                            : `Sample Announcement ${i}`}
                        </h3>
                        <p className="text-sm text-[#4A5568] line-clamp-2">
                          {lang === "tr"
                            ? "Yakında burada duyurular yer alacak. Admin panelinden duyuru ekleyebilirsiniz."
                            : "Announcements will appear here soon. You can add announcements from the admin panel."}
                        </p>
                      </div>
                    </Card>
                  </StaggerItem>
                ))}
          </StaggerContainer>

          <div className="mt-6 text-center sm:hidden">
            <Link href={`/duyurular${langParam}`}>
              <Button variant="ghost" size="sm" className="text-[#E31837]">
                {t.home.view_all}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ YAKLAŞAN ETKİNLİKLER ═══ */}
      <section className="py-16 lg:py-20 bg-[#F7F9FC]" id="upcoming-events">
        <div className="container-altinbas">
          <FadeIn>
            <div className="flex items-center justify-between mb-10">
              <h2 className="font-heading font-bold text-3xl text-[#1B2A4A]">
                {t.home.upcoming_events}
              </h2>
              <Link
                href={`/etkinlikler${langParam}`}
                className="hidden sm:flex items-center gap-2 text-sm font-medium text-[#E31837] hover:text-[#C41230] transition-colors"
              >
                {t.home.view_all}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.length > 0
              ? events.map((event) => {
                  const eventDate = new Date(event.event_date);
                  return (
                    <StaggerItem key={event.id}>
                      <Link href={`/etkinlikler/${event.slug}${langParam}`}>
                        <Card className="h-full flex flex-col hover:shadow-lg transition-shadow card-hover">
                          <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-[#E31837] to-[#FF4757] rounded-xl flex flex-col items-center justify-center text-white">
                              <span className="text-lg font-bold leading-none">
                                {eventDate.getDate()}
                              </span>
                              <span className="text-[10px] uppercase">
                                {eventDate.toLocaleDateString(
                                  lang === "tr" ? "tr-TR" : "en-US",
                                  { month: "short" },
                                )}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-heading font-semibold text-[#1B2A4A] mb-1 truncate">
                                {lang === "tr"
                                  ? event.title_tr
                                  : event.title_en || event.title_tr}
                              </h3>
                              <p className="text-sm text-[#4A5568] line-clamp-2">
                                {lang === "tr"
                                  ? event.description_tr.slice(0, 100)
                                  : (
                                      event.description_en ||
                                      event.description_tr
                                    ).slice(0, 100)}
                                ...
                              </p>
                              {event.location && (
                                <p className="text-xs text-[#718096] mt-2 flex items-center gap-1">
                                  {event.location}
                                </p>
                              )}
                            </div>
                          </div>
                        </Card>
                      </Link>
                    </StaggerItem>
                  );
                })
              : [1, 2, 3].map((i) => (
                  <StaggerItem key={i}>
                    <Card className="h-full flex flex-col">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-[#E31837] to-[#FF4757] rounded-xl flex flex-col items-center justify-center text-white">
                          <span className="text-lg font-bold leading-none">
                            {10 + i}
                          </span>
                          <span className="text-[10px] uppercase">
                            {lang === "tr" ? "Nis" : "Apr"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-heading font-semibold text-[#1B2A4A] mb-1 truncate">
                            {lang === "tr"
                              ? `Örnek Etkinlik ${i}`
                              : `Sample Event ${i}`}
                          </h3>
                          <p className="text-sm text-[#4A5568] line-clamp-2">
                            {lang === "tr"
                              ? "Yakında burada etkinlikler yer alacak. Admin panelinden etkinlik ekleyebilirsiniz."
                              : "Events will appear here soon. You can add events from the admin panel."}
                          </p>
                          <p className="text-xs text-[#718096] mt-2 flex items-center gap-1">
                            Altınbaş Üniversitesi
                          </p>
                        </div>
                      </div>
                    </Card>
                  </StaggerItem>
                ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ═══ GALERİ ÖNİZLEME ═══ */}
      <section className="py-16 lg:py-20" id="gallery-preview">
        <div className="container-altinbas">
          <FadeIn>
            <div className="flex items-center justify-between mb-10">
              <h2 className="font-heading font-bold text-3xl text-[#1B2A4A]">
                {t.home.gallery_preview}
              </h2>
              <Link
                href={`/galeri${langParam}`}
                className="hidden sm:flex items-center gap-2 text-sm font-medium text-[#E31837] hover:text-[#C41230] transition-colors"
              >
                {t.home.view_all}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {albums.length > 0
              ? albums.map((album, index) => (
                  <StaggerItem key={album.id}>
                    <Link href={`/galeri/${album.slug}${langParam}`}>
                      <div className="aspect-square rounded-xl bg-gradient-to-br from-[#1B2A4A]/5 to-[#C9A227]/10 flex items-center justify-center group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg relative">
                        {album.cover_image_url ? (
                          <Image
                            src={album.cover_image_url}
                            alt={
                              lang === "tr"
                                ? album.title_tr
                                : album.title_en || album.title_tr
                            }
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                            loading={index < 4 ? "eager" : "lazy"}
                          />
                        ) : (
                          <Camera className="w-8 h-8 text-[#1B2A4A]/20 group-hover:scale-110 transition-transform duration-300" />
                        )}
                      </div>
                    </Link>
                  </StaggerItem>
                ))
              : [1, 2, 3, 4, 5, 6].map((i) => (
                  <StaggerItem key={i}>
                    <div className="aspect-square rounded-xl bg-gradient-to-br from-[#1B2A4A]/5 to-[#C9A227]/10 flex items-center justify-center group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg">
                      <Camera className="w-8 h-8 text-[#1B2A4A]/20 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                  </StaggerItem>
                ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ═══ SPONSORLAR & İŞ BİRLİKLERİ ═══ */}
      <SponsorsCarousel
        sponsors={sponsors}
        title={lang === "tr" ? "İş Birliklerimiz" : "Our Partners"}
      />
    </>
  );
}
