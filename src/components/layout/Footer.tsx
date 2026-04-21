'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Instagram, Linkedin, Facebook, Youtube, Mail, Phone, MapPin } from 'lucide-react';

// TikTok icon component (Lucide'da yok)
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

import { useLanguage } from '@/context/language-context';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { FooterSettingsQuery, SocialLinkQuery, FooterLinkQuery, ContactInfoQuery } from '@/types';

interface AnnouncementItem {
  id: string;
  title: string;
  slug: string;
  date: string;
}

export function Footer() {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const [asciiContent, setAsciiContent] = useState<string>('');

  // Loading states
  const [isLoading, setIsLoading] = useState(true);

  // Data states
  const [footerSettings, setFooterSettings] = useState<FooterSettingsQuery | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinkQuery[]>([]);
  const [footerLinks, setFooterLinks] = useState<FooterLinkQuery[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfoQuery[]>([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState<AnnouncementItem[]>([]);

  // Fetch all footer data
  useEffect(() => {
    const fetchFooterData = async () => {
      setIsLoading(true);
      const supabase = createClient();

      try {
        // Fetch footer settings
        const { data: footerData, error: footerError } = await supabase
          .from('footer_settings')
          .select('id, logo_url, description_tr, description_en, copyright_text_tr, copyright_text_en, show_social_links, show_contact_info, show_recent_news')
          .eq('is_active', true)
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();

        if (footerError) throw footerError;
        setFooterSettings(footerData);

        // Fetch social links
        const { data: socialData, error: socialError } = await supabase
          .from('social_links')
          .select('id, platform, url, icon, order_index')
          .eq('is_active', true)
          .order('order_index', { ascending: true });

        if (socialError) throw socialError;
        setSocialLinks(socialData || []);

        // Fetch footer links
        const { data: linksData, error: linksError } = await supabase
          .from('footer_links')
          .select('id, section, title_tr, title_en, url, order_index')
          .eq('is_active', true)
          .order('order_index', { ascending: true });

        if (linksError) throw linksError;
        setFooterLinks(linksData || []);

        // Fetch contact info
        const { data: contactData, error: contactError } = await supabase
          .from('contact_info')
          .select('id, type, value_tr, value_en, icon, is_primary')
          .eq('is_active', true)
          .order('order_index', { ascending: true });

        if (contactError) throw contactError;
        setContactInfo(contactData || []);

        // Fetch recent announcements
        const { data: announcementsData, error: announcementsError } = await supabase
          .from('announcements')
          .select('id, title_tr, title_en, slug, published_at, created_at')
          .eq('is_published', true)
          .order('published_at', { ascending: false })
          .limit(3);

        if (announcementsError) throw announcementsError;

        const formatted = (announcementsData || []).map(item => ({
          id: item.id,
          title: lang === 'tr' ? item.title_tr : (item.title_en || item.title_tr),
          slug: item.slug,
          date: item.published_at || item.created_at,
        }));

        setRecentAnnouncements(formatted);
      } catch (error) {
        console.error('Error fetching footer data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFooterData();
  }, [lang]);

  // Admin sayfalarında footer gösterme
  if (pathname.startsWith('/admin')) return null;

  const getHref = (href: string) => {
    return lang === 'en' ? `${href}?lang=en` : href;
  };

  // Group footer links by section
  const quickLinks = footerLinks.filter(link => link.section === 'quick_links');
  const legalLinks = footerLinks.filter(link => link.section === 'legal');

  // Get contact info by type
  const getContactByType = (type: ContactInfoQuery['type']) => {
    return contactInfo.find(c => c.type === type && c.is_primary) ||
      contactInfo.find(c => c.type === type);
  };

  const emailContact = getContactByType('email');
  const phoneContact = getContactByType('phone');
  const addressContact = getContactByType('address');

  // Default values while loading or if data is missing
  const defaultDescription = lang === 'tr'
    ? 'Altınbaş Üniversitesi bünyesinde faaliyet gösteren Genç Kalite Kulübü, kalite bilinci ve liderlik gelişimine katkı sağlamayı amaçlar.'
    : 'The Young Quality Club, operating under Altinbas University, aims to contribute to quality awareness and leadership development.';

  const defaultCopyright = lang === 'tr'
    ? `© ${new Date().getFullYear()} Altınbaş Genç Kalite Kulübü. Tüm hakları saklıdır.`
    : `© ${new Date().getFullYear()} Altinbas Young Quality Club. All rights reserved.`;

  // Get platform icon
  const getSocialIcon = (platform: SocialLinkQuery['platform']) => {
    switch (platform) {
      case 'instagram': return <Instagram className="w-4 h-4" />;
      case 'linkedin': return <Linkedin className="w-4 h-4" />;
      case 'facebook': return <Facebook className="w-4 h-4" />;
      case 'youtube': return <Youtube className="w-4 h-4" />;
      case 'tiktok': return <TikTokIcon className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <>
      {showEasterEgg && (
        <div 
          id="secret-ascii-art" 
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white/95 p-4 backdrop-blur-md cursor-pointer animate-fadeIn" 
          onClick={() => setShowEasterEgg(false)}
          title="Kapatmak için tıklayın"
        >
        <div className="absolute top-4 right-4 text-black/50 text-sm font-light">Kapatmak için ekrana tıklayın...</div>
        <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden">
          <pre 
            className="text-[3px] sm:text-[4px] md:text-[5px] lg:text-[6px] xl:text-[7px] leading-[1.05] text-black font-mono select-text transform scale-[0.8] sm:scale-90"
            onClick={(e) => e.stopPropagation()}
          >
            {asciiContent}
          </pre>
        </div>
      </div>
      )}

      <footer className="footer-main" id="footer">
      {/* Ana Footer İçeriği */}
      <div className="container-altinbas py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Sütun 1: Logo ve Açıklama */}
          <div className="lg:col-span-1">
            <Link href={getHref('/')} className="flex items-center gap-3 mb-4 group">
              <div className="relative w-12 h-12">
                <Image
                  src="/images/logo.png"
                  alt="Genç Kalite Kulübü Logo"
                  fill
                  className="brightness-0 invert transition-transform duration-300 group-hover:scale-105 object-contain"
                />
              </div>
              <div>
                <span className="block text-sm font-heading font-bold text-white leading-tight">
                  ALTINBAŞ
                </span>
                <span className="block text-[10px] font-heading font-medium text-white/70 tracking-wider leading-tight">
                  {lang === 'tr' ? 'GENÇ KALİTE KULÜBÜ' : 'YOUNG QUALITY CLUB'}
                </span>
              </div>
            </Link>
            <p className="text-sm text-white/70 leading-relaxed mt-4">
              {isLoading
                ? defaultDescription
                : (lang === 'tr' ? (footerSettings?.description_tr || defaultDescription) : (footerSettings?.description_en || footerSettings?.description_tr || defaultDescription))
              }
            </p>

            {/* Sosyal Medya */}
            {footerSettings?.show_social_links !== false && (
              <div className="flex items-center gap-3 mt-6">
                {isLoading ? (
                  // Loading placeholders
                  <>
                    <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
                    <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
                    <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
                  </>
                ) : socialLinks.length > 0 ? (
                  socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#E31837] transition-all duration-200"
                      aria-label={link.platform}
                    >
                      {getSocialIcon(link.platform)}
                    </a>
                  ))
                ) : (
                  // Default icons when no social links
                  <>
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center opacity-50">
                      <Instagram className="w-4 h-4" />
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center opacity-50">
                      <TikTokIcon className="w-4 h-4" />
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center opacity-50">
                      <Linkedin className="w-4 h-4" />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Sütun 2: Hızlı Linkler */}
          {quickLinks.length > 0 && (
            <div>
              <h3 className="font-heading font-semibold text-white mb-5 text-sm uppercase tracking-wider border-b border-[#E31837] pb-2 inline-block">
                {lang === 'tr' ? 'Hızlı Linkler' : 'Quick Links'}
              </h3>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-4 bg-white/10 rounded animate-pulse w-3/4" />
                  ))}
                </div>
              ) : (
                <ul className="space-y-3">
                  {quickLinks.map((link) => (
                    <li key={link.id}>
                      <Link
                        href={getHref(link.url)}
                        className="text-sm text-white/70 hover:text-white transition-colors duration-200 flex items-center gap-2 group"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E31837] opacity-0 group-hover:opacity-100 transition-opacity" />
                        {lang === 'tr' ? link.title_tr : (link.title_en || link.title_tr)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Sütun 3: Son Duyurular */}
          {footerSettings?.show_recent_news !== false && (
            <div>
              <h3 className="font-heading font-semibold text-white mb-5 text-sm uppercase tracking-wider border-b border-[#E31837] pb-2 inline-block">
                {lang === 'tr' ? 'Son Duyurular' : 'Latest News'}
              </h3>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i}>
                      <div className="h-4 bg-white/10 rounded animate-pulse w-full mb-1" />
                      <div className="h-3 bg-white/5 rounded animate-pulse w-1/2" />
                    </div>
                  ))}
                </div>
              ) : recentAnnouncements.length > 0 ? (
                <ul className="space-y-3">
                  {recentAnnouncements.slice(0, 3).map((announcement) => (
                    <li key={announcement.id}>
                      <Link
                        href={getHref(`/duyurular/${announcement.slug}`)}
                        className="text-sm text-white/70 hover:text-white transition-colors duration-200 block"
                      >
                        <span className="line-clamp-1">{announcement.title}</span>
                        <span className="text-xs text-white/40 mt-1 block">
                          {new Date(announcement.date).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
                            day: 'numeric',
                            month: 'long',
                          })}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="space-y-3">
                  <li className="text-sm text-white/50">
                    {lang === 'tr'
                      ? 'Henüz duyuru bulunmuyor.'
                      : 'No announcements yet.'}
                  </li>
                </ul>
              )}
            </div>
          )}

          {/* Sütun 4: İletişim */}
          {footerSettings?.show_contact_info !== false && (
            <div>
              <h3 className="font-heading font-semibold text-white mb-5 text-sm uppercase tracking-wider border-b border-[#E31837] pb-2 inline-block">
                {lang === 'tr' ? 'İletişim' : 'Contact'}
              </h3>
              {isLoading ? (
                <div className="space-y-4">
                  <div className="h-12 bg-white/10 rounded animate-pulse" />
                  <div className="h-4 bg-white/10 rounded animate-pulse" />
                  <div className="h-4 bg-white/10 rounded animate-pulse w-3/4" />
                </div>
              ) : (
                <ul className="space-y-4 text-sm">
                  {addressContact && (
                    <li className="flex items-start gap-3 text-white/70">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#E31837]" />
                      <span className="leading-relaxed">
                        {lang === 'tr' ? addressContact.value_tr : (addressContact.value_en || addressContact.value_tr)}
                      </span>
                    </li>
                  )}
                  {emailContact && (
                    <li>
                      <a
                        href={`mailto:${emailContact.value_tr}`}
                        className="flex items-center gap-3 text-white/70 hover:text-white transition-colors"
                      >
                        <Mail className="w-4 h-4 flex-shrink-0 text-[#E31837]" />
                        {emailContact.value_tr}
                      </a>
                    </li>
                  )}
                  {phoneContact && (
                    <li>
                      <a
                        href={`tel:${phoneContact.value_tr.replace(/\s/g, '')}`}
                        className="flex items-center gap-3 text-white/70 hover:text-white transition-colors"
                      >
                        <Phone className="w-4 h-4 flex-shrink-0 text-[#E31837]" />
                        {phoneContact.value_tr}
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Alt Kırmızı Bar - Copyright */}
      <div className="footer-bottom py-4">
        <div className="container-altinbas">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
            <p className="text-white/90">
              {(() => {
                const text = isLoading
                  ? defaultCopyright
                  : (lang === 'tr'
                    ? (footerSettings?.copyright_text_tr || defaultCopyright)
                    : (footerSettings?.copyright_text_en || footerSettings?.copyright_text_tr || defaultCopyright));

                const textStr = String(text);
                const lastDotIndex = textStr.lastIndexOf('.');

                if (lastDotIndex !== -1) {
                  const beforeDot = textStr.substring(0, lastDotIndex);
                  const afterDot = textStr.substring(lastDotIndex + 1);

                  return (
                    <>
                      {beforeDot}
                      <span
                        className="cursor-default"
                        onClick={async () => {
                          if (pathname === '/hakkimizda' || pathname === '/en/hakkimizda') {
                            const password = window.prompt('Lütfen şifreyi giriniz:');
                            if (password) {
                              try {
                                const encoder = new TextEncoder();
                                const pwData = encoder.encode(password.toLowerCase());
                                const hashBuffer = await crypto.subtle.digest('SHA-256', pwData);
                                const hashArray = Array.from(new Uint8Array(hashBuffer));
                                const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

                                const localSupabase = createClient();
                                const { data, error } = await localSupabase
                                  .from('easter_egg_config')
                                  .select('value')
                                  .eq('key', hashHex)
                                  .single();
                                
                                if (data?.value) {
                                  setAsciiContent(atob(data.value));
                                  setShowEasterEgg(true);
                                }
                              } catch (err) {
                                // Yanlış şifre girildiğinde veya key veritabanında bulunamadığında
                                // bilerek sessizce yakalanır ve hiçbir belirteç verilmez.
                              }
                            }
                          }
                        }}
                      >.</span>
                      {afterDot}
                    </>
                  );
                }

                return textStr;
              })()}
            </p>
            {legalLinks.length > 0 && (
              <div className="flex items-center gap-6 text-white/70 text-xs">
                {legalLinks.map((link) => (
                  <Link
                    key={link.id}
                    href={getHref(link.url)}
                    className="hover:text-white transition-colors"
                  >
                    {lang === 'tr' ? link.title_tr : (link.title_en || link.title_tr)}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}
