-- ═══════════════════════════════════════════════════════════════════════════
-- Altınbaş Genç Kalite Kulübü — Supabase Database Schema
-- ═══════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════
-- YARDIMCI: auto-updated_at trigger fonksiyonu
-- ═══════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════
-- 1. DUYURULAR (announcements)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS announcements (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title_tr     TEXT        NOT NULL CHECK (char_length(title_tr) BETWEEN 1 AND 200),
  title_en     TEXT                 CHECK (title_en IS NULL OR char_length(title_en) BETWEEN 1 AND 200),
  slug         TEXT        UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9\-]+$'),
  content_tr   TEXT        NOT NULL CHECK (char_length(content_tr) <= 50000),
  content_en   TEXT                 CHECK (content_en IS NULL OR char_length(content_en) <= 50000),
  excerpt_tr   TEXT                 CHECK (excerpt_tr IS NULL OR char_length(excerpt_tr) <= 500),
  excerpt_en   TEXT                 CHECK (excerpt_en IS NULL OR char_length(excerpt_en) <= 500),
  category     TEXT                 CHECK (category IS NULL OR char_length(category) <= 100),
  image_url    TEXT                 CHECK (image_url IS NULL OR image_url ~ '^https?://'),
  is_published BOOLEAN     NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  author_id    UUID        REFERENCES auth.users(id)
);

CREATE TRIGGER trg_announcements_updated_at
  BEFORE UPDATE ON announcements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ═══════════════════════════════════════════
-- 2. ETKİNLİKLER (events)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS events (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title_tr          TEXT        NOT NULL CHECK (char_length(title_tr) BETWEEN 1 AND 200),
  title_en          TEXT                 CHECK (title_en IS NULL OR char_length(title_en) BETWEEN 1 AND 200),
  slug              TEXT        UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9\-]+$'),
  description_tr    TEXT        NOT NULL CHECK (char_length(description_tr) <= 10000),
  description_en    TEXT                 CHECK (description_en IS NULL OR char_length(description_en) <= 10000),
  location          TEXT                 CHECK (location IS NULL OR char_length(location) <= 300),
  event_date        TIMESTAMPTZ NOT NULL,
  event_end_date    TIMESTAMPTZ          CHECK (event_end_date IS NULL OR event_end_date > event_date),
  image_url         TEXT                 CHECK (image_url IS NULL OR image_url ~ '^https?://'),
  registration_link TEXT,
  is_published      BOOLEAN     NOT NULL DEFAULT false,
  is_popup          BOOLEAN     NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  author_id         UUID        REFERENCES auth.users(id)
);

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Aynı anda sadece bir popup aktif olabilir
CREATE UNIQUE INDEX IF NOT EXISTS idx_events_single_popup ON events (is_popup) WHERE is_popup = true;

-- ═══════════════════════════════════════════
-- 3. GALERİ ALBÜMLERİ (albums)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS albums (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title_tr         TEXT        NOT NULL CHECK (char_length(title_tr) BETWEEN 1 AND 200),
  title_en         TEXT                 CHECK (title_en IS NULL OR char_length(title_en) BETWEEN 1 AND 200),
  slug             TEXT        UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9\-]+$'),
  description_tr   TEXT                 CHECK (description_tr IS NULL OR char_length(description_tr) <= 1000),
  description_en   TEXT                 CHECK (description_en IS NULL OR char_length(description_en) <= 1000),
  cover_image_url  TEXT                 CHECK (cover_image_url IS NULL OR cover_image_url ~ '^https?://'),
  sort_order       INT         NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════
-- 4. FOTOĞRAFLAR (photos)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS photos (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id    UUID        REFERENCES albums(id) ON DELETE CASCADE,
  url         TEXT        NOT NULL CHECK (url ~ '^https?://'),
  caption_tr  TEXT                 CHECK (caption_tr IS NULL OR char_length(caption_tr) <= 300),
  caption_en  TEXT                 CHECK (caption_en IS NULL OR char_length(caption_en) <= 300),
  sort_order  INT         NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════
-- 5. YÖNETİM KURULU (team_members)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS team_members (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  role_tr          TEXT        NOT NULL CHECK (char_length(role_tr) BETWEEN 1 AND 100),
  role_en          TEXT                 CHECK (role_en IS NULL OR char_length(role_en) BETWEEN 1 AND 100),
  image_url        TEXT                 CHECK (image_url IS NULL OR image_url ~ '^https?://'),
  social_linkedin  TEXT                 CHECK (social_linkedin IS NULL OR social_linkedin ~ '^https?://'),
  social_instagram TEXT                 CHECK (social_instagram IS NULL OR social_instagram ~ '^https://www\.instagram\.com/'),
  sort_order       INT         NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════
-- 6. SİTE AYARLARI (site_settings)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT    PRIMARY KEY CHECK (char_length(key) BETWEEN 1 AND 100),
  value      JSONB   NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ═══════════════════════════════════════════
-- 7. HERO SLIDER (hero_slides)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS hero_slides (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title_tr     TEXT                 CHECK (title_tr IS NULL OR char_length(title_tr) BETWEEN 1 AND 200),
  title_en     TEXT                 CHECK (title_en IS NULL OR char_length(title_en) BETWEEN 1 AND 200),
  subtitle_tr  TEXT                 CHECK (subtitle_tr IS NULL OR char_length(subtitle_tr) BETWEEN 1 AND 500),
  subtitle_en  TEXT                 CHECK (subtitle_en IS NULL OR char_length(subtitle_en) BETWEEN 1 AND 500),
  image_url    TEXT                 CHECK (image_url IS NULL OR image_url ~ '^https?://'),
  media_type   TEXT        NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  video_url    TEXT                 CHECK (video_url IS NULL OR video_url ~ '^https?://'),
  show_logo    BOOLEAN     NOT NULL DEFAULT false,
  cta_text_tr  TEXT                 CHECK (cta_text_tr IS NULL OR char_length(cta_text_tr) BETWEEN 1 AND 100),
  cta_text_en  TEXT                 CHECK (cta_text_en IS NULL OR char_length(cta_text_en) BETWEEN 1 AND 100),
  cta_link     TEXT,
  order_index  INT         NOT NULL DEFAULT 0 CHECK (order_index >= 0),
  is_active    BOOLEAN     NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_hero_slides_updated_at
  BEFORE UPDATE ON hero_slides
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ═══════════════════════════════════════════
-- 8. YÖNETİCİLER (admin_users)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS admin_users (
  user_id UUID REFERENCES auth.users(id) PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Admin kontrol fonksiyonu
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users WHERE user_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ═══════════════════════════════════════════
-- RLS (Row Level Security) Politikaları
-- ═══════════════════════════════════════════

-- Duyurular
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read published announcements"
  ON announcements FOR SELECT
  USING (is_published = true);

CREATE POLICY "Admin: full access to announcements"
  ON announcements FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Etkinlikler
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read published events"
  ON events FOR SELECT
  USING (is_published = true);

CREATE POLICY "Admin: full access to events"
  ON events FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Albümler
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read albums"
  ON albums FOR SELECT USING (true);

CREATE POLICY "Admin: full access to albums"
  ON albums FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Fotoğraflar
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read photos"
  ON photos FOR SELECT USING (true);

CREATE POLICY "Admin: full access to photos"
  ON photos FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Ekip Üyeleri
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read team members"
  ON team_members FOR SELECT USING (true);

CREATE POLICY "Admin: full access to team members"
  ON team_members FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Hero Slides
ALTER TABLE hero_slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read active hero slides"
  ON hero_slides FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin: full access to hero slides"
  ON hero_slides FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Site Ayarları
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read site settings"
  ON site_settings FOR SELECT USING (true);

CREATE POLICY "Admin: full access to site settings"
  ON site_settings FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ═══════════════════════════════════════════
-- Varsayılan Ayarlar
-- ═══════════════════════════════════════════
INSERT INTO site_settings (key, value) VALUES
  ('social_links',    '{"instagram": "", "twitter": "", "linkedin": ""}'::jsonb),
  ('contact_info',    '{"email": "", "address": "Altınbaş Üniversitesi, İstanbul"}'::jsonb),
  ('stats',           '{"member_count": 0, "event_count": 0, "founded_year": 2020}'::jsonb),
  ('about_tr',        '{"mission": "", "vision": "", "description": ""}'::jsonb),
  ('about_en',        '{"mission": "", "vision": "", "description": ""}'::jsonb),
  ('formspree_url',   '{"url": ""}'::jsonb),
  ('google_form_url', '{"url": ""}'::jsonb),
  ('popup_enabled',   '{"enabled": false}'::jsonb),
  ('maintenance_mode','{"enabled": false}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ═══════════════════════════════════════════
-- 7. SAYFA İÇERİKLERİ (page_contents)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS page_contents (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  page_slug            TEXT        UNIQUE NOT NULL CHECK (page_slug ~ '^[a-z0-9\-]+$'),
  title_tr             TEXT        NOT NULL CHECK (char_length(title_tr) BETWEEN 1 AND 200),
  title_en             TEXT                 CHECK (title_en IS NULL OR char_length(title_en) BETWEEN 1 AND 200),
  content_tr           TEXT                 CHECK (content_tr IS NULL OR char_length(content_tr) <= 50000),
  content_en           TEXT                 CHECK (content_en IS NULL OR char_length(content_en) <= 50000),
  meta_description_tr  TEXT                 CHECK (meta_description_tr IS NULL OR char_length(meta_description_tr) <= 500),
  meta_description_en  TEXT                 CHECK (meta_description_en IS NULL OR char_length(meta_description_en) <= 500),
  is_published         BOOLEAN     NOT NULL DEFAULT true,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_page_contents_updated_at
  BEFORE UPDATE ON page_contents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS Politikaları - Page Contents
ALTER TABLE page_contents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read published page contents"
  ON page_contents FOR SELECT
  USING (is_published = true);

CREATE POLICY "Admin: full access to page contents"
  ON page_contents FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Sayfa içerikleri başlangıç verileri
INSERT INTO page_contents (page_slug, title_tr, title_en, content_tr, content_en, meta_description_tr, meta_description_en, is_published)
VALUES 
  ('hakkimizda', 'Hakkımızda', 'About Us', '', '', 'Altınbaş Genç Kalite Kulübü hakkında bilgi', 'About Altınbaş Young Quality Club', true),
  ('iletisim', 'İletişim', 'Contact', '', '', 'Altınbaş Genç Kalite Kulübü iletişim bilgileri', 'Contact Altınbaş Young Quality Club', true),
  ('footer', 'Footer', 'Footer', '', '', 'Sayfa alt bilgisi', 'Footer content', true),
  ('gizlilik-politikasi', 'Gizlilik Politikası', 'Privacy Policy', '', '', 'Altınbaş Genç Kalite Kulübü gizlilik politikası', 'Privacy policy of Altınbaş Young Quality Club', true),
  ('kullanim-kosullari', 'Kullanım Koşulları', 'Terms of Use', '', '', 'Altınbaş Genç Kalite Kulübü kullanım koşulları', 'Terms of use for Altınbaş Young Quality Club', true)
ON CONFLICT (page_slug) DO NOTHING;

-- ═══════════════════════════════════════════
-- 8. FOOTER AYARLARI (footer_settings)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS footer_settings (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  logo_url             TEXT,
  description_tr       TEXT        CHECK (char_length(description_tr) <= 500),
  description_en       TEXT        CHECK (char_length(description_en) <= 500),
  copyright_text_tr    TEXT        CHECK (char_length(copyright_text_tr) <= 200),
  copyright_text_en    TEXT        CHECK (char_length(copyright_text_en) <= 200),
  show_social_links    BOOLEAN     NOT NULL DEFAULT true,
  show_contact_info    BOOLEAN     NOT NULL DEFAULT true,
  show_recent_news     BOOLEAN     NOT NULL DEFAULT true,
  is_active            BOOLEAN     NOT NULL DEFAULT true,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_footer_settings_updated_at
  BEFORE UPDATE ON footer_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS Politikaları - Footer Settings
ALTER TABLE footer_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read active footer settings"
  ON footer_settings FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin: full access to footer settings"
  ON footer_settings FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Footer settings başlangıç verisi
INSERT INTO footer_settings (description_tr, description_en, copyright_text_tr, copyright_text_en)
VALUES 
  ('Altınbaş Üniversitesi bünyesinde faaliyet gösteren Genç Kalite Kulübü, kalite bilinci ve liderlik gelişimine katkı sağlamayı amaçlar.', 
   'The Young Quality Club, operating under Altınbaş University, aims to contribute to quality awareness and leadership development.',
   '© 2026 Altınbaş Genç Kalite Kulübü. Tüm hakları saklıdır.',
   '© 2026 Altınbaş Young Quality Club. All rights reserved.')
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════
-- 9. SOSYAL MEDYA LİNKLERİ (social_links)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS social_links (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  platform             TEXT        NOT NULL CHECK (platform IN ('instagram', 'tiktok', 'linkedin', 'facebook', 'youtube', 'twitter')),
  url                  TEXT        NOT NULL CHECK (url ~ '^https?://'),
  icon                 TEXT,
  order_index          INT         NOT NULL DEFAULT 0 CHECK (order_index >= 0),
  is_active            BOOLEAN     NOT NULL DEFAULT true,
  show_on_contact_page BOOLEAN     NOT NULL DEFAULT true,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON social_links
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS Politikaları - Social Links
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read active social links"
  ON social_links FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin: full access to social links"
  ON social_links FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ═══════════════════════════════════════════
-- 10. FOOTER LİNKLERİ (footer_links)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS footer_links (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  section              TEXT        NOT NULL CHECK (section IN ('pages', 'legal', 'social')),
  title_tr             TEXT        NOT NULL CHECK (char_length(title_tr) BETWEEN 1 AND 100),
  title_en             TEXT                 CHECK (title_en IS NULL OR char_length(title_en) BETWEEN 1 AND 100),
  url                  TEXT        NOT NULL,
  order_index          INT         NOT NULL DEFAULT 0 CHECK (order_index >= 0),
  is_active            BOOLEAN     NOT NULL DEFAULT true,
  show_on_contact_page BOOLEAN     NOT NULL DEFAULT true,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS Politikaları - Footer Links
ALTER TABLE footer_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read active footer links"
  ON footer_links FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin: full access to footer links"
  ON footer_links FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Footer linkleri başlangıç verileri
INSERT INTO footer_links (section, title_tr, title_en, url, order_index, is_active)
VALUES 
  ('legal', 'Gizlilik Politikası', 'Privacy Policy', '/gizlilik-politikasi', 1, true),
  ('legal', 'Kullanım Koşulları', 'Terms of Use', '/kullanim-kosullari', 2, true)
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════
-- 9. SPONSORLAR & İŞ BİRLİKLERİ (sponsors)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS sponsors (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  logo_url    TEXT        NOT NULL CHECK (logo_url ~ '^https?://'),
  website_url TEXT                 CHECK (website_url IS NULL OR website_url ~ '^https?://'),
  order_index INT         NOT NULL DEFAULT 0 CHECK (order_index >= 0),
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_sponsors_updated_at
  BEFORE UPDATE ON sponsors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS Politikaları - Sponsors
ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public: read active sponsors"
  ON sponsors FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin: full access to sponsors"
  ON sponsors FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Admin Users tablosu RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin: manage admin users"
  ON admin_users FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ═══════════════════════════════════════════
-- Admin Kullanıcısı Ekleme Talimatı
-- ═══════════════════════════════════════════
-- İlk admin kullanıcısını eklemek için:
-- 1. Supabase Dashboard > SQL Editor'a gidin
-- 2. Aşağıdaki sorguyu çalıştırın (AUTH_USER_ID yerine gerçek UUID yazın):
--
-- INSERT INTO admin_users (user_id) VALUES ('AUTH_USER_ID');
--
-- Not: Önce Supabase Auth ile bir kullanıcı oluşturun, ardından UUID'sini alın.

-- ═══════════════════════════════════════════
-- 10. GİZLİ SÜRPRİZ AYARLARI (easter_egg_config)
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.easter_egg_config (
    id SERIAL PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL
);

ALTER TABLE public.easter_egg_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON public.easter_egg_config
    FOR SELECT USING (true);

-- İçi şifreli ASCII doldurulmalıdır, Base64 formatında:
-- Key değeri, belirlenen şifrenin SHA-256 Hashlenmiş halidir.
INSERT INTO public.easter_egg_config (key, value) 
VALUES ('BURAYA_SİFRE_HASHİ_GELECEK', 'BURAYA_BASE64_YAZISI_GELECEK')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
