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

-- Admin kontrol fonksiyonu (Güvenlik: SECURITY DEFINER + search_path)
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users WHERE user_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public;

-- ═══════════════════════════════════════════
-- RLS (Row Level Security) Politikaları
-- OPTIMIZED: Tek SELECT policy + Ayrı write policy
-- PERFORMANS: (select auth.uid()) kullanımı
-- ═══════════════════════════════════════════

-- ----------------------------------------
-- 1. ALBUMS (Herkese açık okuma)
-- ----------------------------------------
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Albums: read access"
  ON albums FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Albums: admin write"
  ON albums FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 2. ANNOUNCEMENTS (Sadece yayınlananlar public)
-- ----------------------------------------
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Announcements: read access"
  ON announcements FOR SELECT
  TO anon, authenticated
  USING (
    is_published = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Announcements: admin write"
  ON announcements FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 3. EVENTS (Sadece yayınlananlar public)
-- ----------------------------------------
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Events: read access"
  ON events FOR SELECT
  TO anon, authenticated
  USING (
    is_published = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Events: admin write"
  ON events FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 4. PHOTOS (Herkese açık okuma)
-- ----------------------------------------
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Photos: read access"
  ON photos FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Photos: admin write"
  ON photos FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 5. TEAM_MEMBERS (Herkese açık okuma)
-- ----------------------------------------
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members: read access"
  ON team_members FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Team members: admin write"
  ON team_members FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 6. HERO_SLIDES (Sadece aktifler public)
-- ----------------------------------------
ALTER TABLE hero_slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hero slides: read access"
  ON hero_slides FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Hero slides: admin write"
  ON hero_slides FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 7. SITE_SETTINGS (Herkese açık okuma)
-- ----------------------------------------
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site settings: read access"
  ON site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Site settings: admin write"
  ON site_settings FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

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

-- ----------------------------------------
-- 8. PAGE_CONTENTS (Sadece yayınlananlar public)
-- ----------------------------------------
ALTER TABLE page_contents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Page contents: read access"
  ON page_contents FOR SELECT
  TO anon, authenticated
  USING (
    is_published = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Page contents: admin write"
  ON page_contents FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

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

-- ----------------------------------------
-- 9. FOOTER_SETTINGS (Sadece aktifler public)
-- ----------------------------------------
ALTER TABLE footer_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Footer settings: read access"
  ON footer_settings FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Footer settings: admin write"
  ON footer_settings FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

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

-- ----------------------------------------
-- 10. SOCIAL_LINKS (Sadece aktifler public)
-- ----------------------------------------
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Social links: read access"
  ON social_links FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Social links: admin write"
  ON social_links FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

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

-- ----------------------------------------
-- 11. FOOTER_LINKS (Sadece aktifler public)
-- ----------------------------------------
ALTER TABLE footer_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Footer links: read access"
  ON footer_links FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Footer links: admin write"
  ON footer_links FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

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

-- ----------------------------------------
-- 12. SPONSORS (Sadece aktifler public)
-- ----------------------------------------
ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sponsors: read access"
  ON sponsors FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Sponsors: admin write"
  ON sponsors FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 13. ADMIN_USERS (Sadece admin erişimi)
-- ----------------------------------------
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin users: admin access"
  ON admin_users FOR ALL
  TO authenticated
  USING (is_admin((select auth.uid())))
  WITH CHECK (is_admin((select auth.uid())));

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

-- ----------------------------------------
-- 14. EASTER_EGG_CONFIG (Herkese açık okuma)
-- ----------------------------------------
ALTER TABLE easter_egg_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Easter egg: read access"
  ON easter_egg_config FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Easter egg: admin write"
  ON easter_egg_config FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- İçi şifreli ASCII doldurulmalıdır, Base64 formatında:
-- Key değeri, belirlenen şifrenin SHA-256 Hashlenmiş halidir.
INSERT INTO public.easter_egg_config (key, value) 
VALUES ('BURAYA_SİFRE_HASHİ_GELECEK', 'BURAYA_BASE64_YAZISI_GELECEK')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- ═══════════════════════════════════════════════════════════════════════════
-- EKSİK TABLOLAR (Veritabanında var, schema'da ekleniyor)
-- ═══════════════════════════════════════════════════════════════════════════

-- ----------------------------------------
-- 15. CONTACT_INFO (İletişim bilgileri)
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS contact_info (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  type        TEXT        NOT NULL CHECK (type IN ('email', 'phone', 'address')),
  value_tr    TEXT        NOT NULL,
  value_en    TEXT,
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_contact_info_updated_at
  BEFORE UPDATE ON contact_info
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE POLICY "Contact info: read access"
  ON contact_info FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Contact info: admin write"
  ON contact_info FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 16. FAQS (Sıkça Sorulan Sorular)
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  question_tr TEXT        NOT NULL,
  question_en TEXT,
  answer_tr   TEXT        NOT NULL,
  answer_en   TEXT,
  order_index INT         NOT NULL DEFAULT 0 CHECK (order_index >= 0),
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_faqs_updated_at
  BEFORE UPDATE ON faqs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE POLICY "FAQs: read access"
  ON faqs FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "FAQs: admin write"
  ON faqs FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 17. GLOBAL_SETTINGS (Global ayarlar)
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS global_settings (
  key         TEXT        PRIMARY KEY CHECK (char_length(key) BETWEEN 1 AND 100),
  value       JSONB       NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_global_settings_updated_at
  BEFORE UPDATE ON global_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE POLICY "Global settings: read access"
  ON global_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Global settings: admin write"
  ON global_settings FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 18. PAGE_ACCESS_CONTROL (Sayfa erişim kontrolü)
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS page_access_control (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  page_slug   TEXT        NOT NULL UNIQUE CHECK (page_slug ~ '^[a-z0-9\-]+$'),
  is_public   BOOLEAN     NOT NULL DEFAULT true,
  allowed_roles TEXT[]    DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_page_access_control_updated_at
  BEFORE UPDATE ON page_access_control
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE POLICY "Page access: read access"
  ON page_access_control FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Page access: admin write"
  ON page_access_control FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ----------------------------------------
-- 19. QUICK_LINKS (Hızlı bağlantılar)
-- ----------------------------------------
CREATE TABLE IF NOT EXISTS quick_links (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title_tr    TEXT        NOT NULL CHECK (char_length(title_tr) BETWEEN 1 AND 100),
  title_en    TEXT,
  url         TEXT        NOT NULL,
  icon        TEXT,
  order_index INT         NOT NULL DEFAULT 0 CHECK (order_index >= 0),
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_quick_links_updated_at
  BEFORE UPDATE ON quick_links
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE POLICY "Quick links: read access"
  ON quick_links FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    is_admin((select auth.uid()))
  );

CREATE POLICY "Quick links: admin write"
  ON quick_links FOR ALL
  TO authenticated
  WITH CHECK (is_admin((select auth.uid())));

-- ═══════════════════════════════════════════════════════════════════════════
-- PERFORMANS INDEX'LERİ
-- ═══════════════════════════════════════════════════════════════════════════

-- Foreign Key Index'leri
CREATE INDEX IF NOT EXISTS idx_announcements_author_id ON announcements(author_id);
CREATE INDEX IF NOT EXISTS idx_events_author_id ON events(author_id);
CREATE INDEX IF NOT EXISTS idx_photos_album_id ON photos(album_id);
