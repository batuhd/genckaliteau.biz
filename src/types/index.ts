// ═══════════════════════════════════════
// Genç Kalite Kulübü — Merkezi TypeScript Tipleri
// ═══════════════════════════════════════

export type Language = "tr" | "en";

// ── Duyurular ──
export interface Announcement {
  id: string;
  title_tr: string;
  title_en: string | null;
  slug: string;
  content_tr: string;
  content_en: string | null;
  excerpt_tr: string | null;
  excerpt_en: string | null;
  category: string | null;
  image_url: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author_id: string | null;
}

// ── Etkinlikler ──
export interface Event {
  id: string;
  title_tr: string;
  title_en: string | null;
  slug: string;
  description_tr: string;
  description_en: string | null;
  location: string | null;
  event_date: string;
  event_end_date: string | null;
  image_url: string | null;
  registration_link: string | null;
  is_published: boolean;
  is_popup: boolean;
  created_at: string;
  updated_at: string;
  author_id: string | null;
}

// ── Galeri Albümleri ──
export interface Album {
  id: string;
  title_tr: string;
  title_en: string | null;
  slug: string;
  description_tr: string | null;
  description_en: string | null;
  cover_image_url: string | null;
  created_at: string;
}

// ── Yönetim Kurulu ──
export interface TeamMember {
  id: string;
  name: string;
  role_tr: string;
  role_en: string | null;
  image_url: string | null;
  social_linkedin: string | null;
  social_instagram: string | null;
  social_github: string | null;
  social_website: string | null;
  sort_order: number;
  created_at: string;
}

// ── İstatistikler ──
export interface SiteStats {
  member_count: number;
  event_count: number;
  founded_year: number;
}

// ── Hero Slider ──
export interface HeroSlide {
  id: string;
  title_tr: string | null;
  title_en: string | null;
  subtitle_tr: string | null;
  subtitle_en: string | null;
  image_url: string | null;
  media_type: 'image' | 'video';
  video_url: string | null;
  show_logo: boolean;
  cta_text_tr: string | null;
  cta_text_en: string | null;
  cta_link: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ── Hızlı Linkler ──
export interface QuickLink {
  id: string;
  title_tr: string;
  title_en: string | null;
  icon:
    | "announcements"
    | "events"
    | "gallery"
    | "about"
    | "contact"
    | "team"
    | "home"
    | "faq";
  link: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
}

// ── Sayfa İçerikleri ──
export interface PageContent {
  id: string;
  page_slug: string;
  title_tr: string;
  title_en: string | null;
  content_tr: string;
  content_en: string | null;
  meta_description_tr: string | null;
  meta_description_en: string | null;
  is_published: boolean;
  updated_at: string;
  created_at: string;
}

// ── Footer Ayarları ──
export interface FooterSettings {
  id: string;
  logo_url: string | null;
  description_tr: string | null;
  description_en: string | null;
  copyright_text_tr: string;
  copyright_text_en: string;
  show_social_links: boolean;
  show_contact_info: boolean;
  show_recent_news: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ── Sosyal Medya Linkleri ──
export interface SocialLink {
  id: string;
  platform:
    | "instagram"
    | "tiktok"
    | "linkedin"
    | "facebook"
    | "youtube"
    | "twitter";
  url: string;
  icon: string;
  order_index: number;
  is_active: boolean;
  show_on_contact_page?: boolean;
  created_at: string;
  updated_at: string;
}

// ── İletişim Bilgileri ──
export interface ContactInfo {
  id: string;
  type: "email" | "phone" | "address" | "whatsapp" | "maps";
  value_tr: string;
  value_en: string | null;
  icon: string;
  is_primary: boolean;
  is_active: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

// ── Footer Linkleri ──
export interface FooterLink {
  id: string;
  section: "quick_links" | "legal" | "social";
  title_tr: string;
  title_en: string | null;
  url: string;
  order_index: number;
  is_active: boolean;
  show_on_contact_page?: boolean;
  created_at: string;
  updated_at: string;
}

// ── SSS (Sıkça Sorulan Sorular) ──
export interface FAQ {
  id: string;
  question_tr: string;
  question_en: string | null;
  answer_tr: string;
  answer_en: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ── Sayfa Erişim Kontrolü ──
export interface PageAccessControl {
  id: string;
  page_path: string;
  page_name_tr: string;
  page_name_en: string | null;
  is_accessible: boolean;
  created_at: string;
  updated_at: string;
}

// ── Sponsorlar & İş Birlikleri ──
export interface Sponsor {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ═══════════════════════════════════════
// Query Tipleri (Sorgularda kullanılan)
// ═══════════════════════════════════════

/** FAQ liste görünümü için */
export type FAQListItem = Pick<
  FAQ,
  | "id"
  | "question_tr"
  | "question_en"
  | "answer_tr"
  | "answer_en"
  | "sort_order"
>;

/** Footer ayarları sorgusu için */
export type FooterSettingsQuery = Pick<
  FooterSettings,
  | "id"
  | "logo_url"
  | "description_tr"
  | "description_en"
  | "copyright_text_tr"
  | "copyright_text_en"
  | "show_social_links"
  | "show_contact_info"
  | "show_recent_news"
>;

/** Sosyal link sorgusu için */
export type SocialLinkQuery = Pick<
  SocialLink,
  "id" | "platform" | "url" | "icon" | "order_index"
>;

/** Footer link sorgusu için */
export type FooterLinkQuery = Pick<
  FooterLink,
  "id" | "section" | "title_tr" | "title_en" | "url" | "order_index"
>;

/** İletişim bilgisi sorgusu için */
export type ContactInfoQuery = Pick<
  ContactInfo,
  "id" | "type" | "value_tr" | "value_en" | "icon" | "is_primary"
>;

/** Hızlı link sorgusu için */
export type QuickLinkQuery = Pick<
  QuickLink,
  "id" | "title_tr" | "title_en" | "icon" | "link" | "order_index"
>;
