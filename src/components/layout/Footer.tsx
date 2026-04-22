import { createClient } from '@/lib/supabase/server';
import { FooterClient } from './FooterClient';
import type { FooterSettingsQuery, SocialLinkQuery, FooterLinkQuery, ContactInfoQuery } from '@/types';

export async function Footer() {
  let footerSettings: FooterSettingsQuery | null = null;
  let socialLinks: SocialLinkQuery[] = [];
  let footerLinks: FooterLinkQuery[] = [];
  let contactInfo: ContactInfoQuery[] = [];
  let announcements: { id: string; title_tr: string; title_en: string | null; slug: string; published_at: string | null; created_at: string }[] = [];

  try {
    const supabase = await createClient();

    // Tüm sorguları paralel çalıştır — 5 sıralı sorgu yerine tek Promise.all
    const [
      { data: settingsData },
      { data: socialData },
      { data: linksData },
      { data: contactData },
      { data: announcementsData },
    ] = await Promise.all([
      supabase
        .from('footer_settings')
        .select('id, logo_url, description_tr, description_en, copyright_text_tr, copyright_text_en, show_social_links, show_contact_info, show_recent_news')
        .eq('is_active', true)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('social_links')
        .select('id, platform, url, icon, order_index')
        .eq('is_active', true)
        .order('order_index', { ascending: true }),
      supabase
        .from('footer_links')
        .select('id, section, title_tr, title_en, url, order_index')
        .eq('is_active', true)
        .order('order_index', { ascending: true }),
      supabase
        .from('contact_info')
        .select('id, type, value_tr, value_en, icon, is_primary')
        .eq('is_active', true)
        .order('order_index', { ascending: true }),
      supabase
        .from('announcements')
        .select('id, title_tr, title_en, slug, published_at, created_at')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(3),
    ]);

    footerSettings = settingsData || null;
    socialLinks = (socialData || []) as SocialLinkQuery[];
    footerLinks = (linksData || []) as FooterLinkQuery[];
    contactInfo = (contactData || []) as ContactInfoQuery[];
    announcements = announcementsData || [];
  } catch (error) {
    console.error('Error fetching footer data:', error);
  }

  return (
    <FooterClient
      initialSettings={footerSettings}
      initialSocialLinks={socialLinks}
      initialFooterLinks={footerLinks}
      initialContactInfo={contactInfo}
      initialAnnouncements={announcements}
    />
  );
}
