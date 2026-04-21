<div align="center">
  <img src="https://github.com/user-attachments/assets/489ab39a-f7dc-4d7c-99d6-f525e7c18739" alt="Genç Kalite Kulübü Banner" width="100%"/>
</div>

<h1 align="center">Altınbaş Üniversitesi Genç Kalite Kulübü</h1>

<p align="center">
  <strong>Modern, hızlı ve SEO dostu web sitesi</strong><br>
  Next.js 16 + React 19 + Supabase
</p>

<p align="center">
  <a href="https://nextjs.org/" target="_blank">
    <img src="https://img.shields.io/badge/Next.js-16.2.2-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
  </a>
  <a href="https://react.dev/" target="_blank">
    <img src="https://img.shields.io/badge/React-19.2.4-61DAFB?style=for-the-badge&logo=react" alt="React"/>
  </a>
  <a href="https://www.typescriptlang.org/" target="_blank">
    <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
  </a>
  <a href="https://tailwindcss.com/" target="_blank">
    <img src="https://img.shields.io/badge/Tailwind%20CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS"/>
  </a>
  <a href="https://supabase.com/" target="_blank">
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase"/>
  </a>
</p>

---

## 📋 İçindekiler

- [Proje Hakkında](#proje-hakkında)
- [Özellikler](#özellikler)
- [Teknoloji Stack'i](#teknoloji-stacki)
- [Proje Yapısı](#proje-yapısı)
- [Veritabanı Şeması](#veritabanı-şeması)
- [Ortam Değişkenleri](#ortam-değişkenleri)
- [Kurulum](#kurulum)
- [Kullanılabilir Komutlar](#kullanılabilir-komutlar)
- [Admin Paneli](#admin-paneli)
- [Güvenlik](#güvenlik)
- [SEO ve Performans](#seo-ve-performans)
- [Lisans](#lisans)

---

## 🎯 Proje Hakkında

**Altınbaş Üniversitesi Genç Kalite Kulübü** resmi web sitesi, kulübün faaliyetlerini, etkinliklerini, duyurularını ve ekibini tanıtan kapsamlı bir web uygulamasıdır. Modern web teknolojileri kullanılarak geliştirilmiş olup, yüksek performans, güvenlik ve kullanıcı deneyimi odaklıdır.

### 🌟 Temel Özellikler

- **Modern Tasarım**: Profesyonel ve kurumsal görünüm
- **Hızlı Performans**: Next.js App Router ile optimize edilmiş
- **SEO Dostu**: Arama motorları için optimize edilmiş yapı
- **Güvenli**: Çok katmanlı güvenlik önlemleri
- **Kolay Yönetim**: Kullanıcı dostu admin paneli

---

## ✨ Özellikler

### 🏠 Dinamik Anasayfa
- Hero slider ile görseller
- Son duyurular listesi
- Yaklaşan etkinlikler
- Fotoğraf galerisi önizlemesi
- İstatistikler ve sayaçlar
- Sponsor ve iş birlikleri

### 📢 Duyuru Sistemi
- Kategori bazlı duyuru yönetimi
- Detaylı duyuru sayfaları
- Tarih filtreleme
- Yayın durumu kontrolü

### 📅 Etkinlik Takvimi
- Yaklaşan etkinlikler görünümü
- Geçmiş etkinlikler arşivi
- Etkinlik detay sayfaları
- Kayıt linkleri entegrasyonu
- Anasayfa popup desteği

### 🖼️ Fotoğraf Galerisi
- Albüm bazlı organizasyon
- Lightbox görüntüleme
- Sürükle-bırak fotoğraf yükleme
- Sıralama ve düzenleme

### 👥 Ekip Tanıtımı
- Yönetim kurulu üyeleri
- Pozisyon ve unvan yönetimi
- Sosyal medya linkleri
- Sürükle-bırak sıralama

### 🌍 Çift Dil Desteği
- Türkçe (TR) - Varsayılan
- İngilizce (EN)
- Dinamik dil değiştirme
- URL tabanlı dil yönetimi

### 🔐 Admin Paneli (CMS)
- Tam yetkili içerik yönetimi
- WYSIWYG markdown editörü
- Gerçek zamanlı önizleme
- Toplu işlemler desteği

### ⚙️ Bakım Modu
- Sitenin geçici olarak kapatılması
- Özel bakım sayfası
- Admin erişimi koruma
- Hızlı açma/kapama

### 🔍 SEO Optimizasyonu
- Dinamik meta tag'ler
- Open Graph entegrasyonu
- Otomatik sitemap.xml
- robots.txt yapılandırması
- Yapısal veri (JSON-LD)

### 🛡️ Güvenlik Özellikleri
- CSP (Content Security Policy) headers
- Rate limiting (Upstash Redis)
- Row Level Security (RLS)
- CAPTCHA entegrasyonu (Cloudflare Turnstile)
- XSS koruması

---

## 🛠️ Teknoloji Stack'i

### Frontend
| Teknoloji | Versiyon | Açıklama |
|-----------|----------|----------|
| **Next.js** | 16.2.2 | React framework (App Router) |
| **React** | 19.2.4 | UI library |
| **TypeScript** | 5.x | Type safety |
| **Tailwind CSS** | 4.x | Utility-first CSS framework |

### Backend & Database
| Teknoloji | Açıklama |
|-----------|----------|
| **Supabase** | PostgreSQL database + Authentication |
| **@supabase/ssr** | Server-side rendering client |
| **@supabase/supabase-js** | JavaScript client |

### Animasyon & UI
| Teknoloji | Açıklama |
|-----------|----------|
| **Framer Motion** | React animasyonları |
| **Lucide React** | İkon kütüphanesi |
| **Sonner** | Toast bildirimleri |
| **shadcn/ui** | Temel UI bileşenleri |

### Güvenlik & Performance
| Teknoloji | Açıklama |
|-----------|----------|
| **Upstash Redis** | Rate limiting ve caching |
| **Cloudflare Turnstile** | CAPTCHA/bot koruması |
| **Vercel Analytics** | Web analytics |

### Form & Content
| Teknoloji | Açıklama |
|-----------|----------|
| **Zod** | Schema validasyonu |
| **React Markdown** | Markdown render |
| **Rehype Sanitize** | XSS koruması |

### 🎨 Teknoloji Stack Görselleştirme

<img src="./public/tech-stack.svg" alt="Teknoloji Stack" width="100%"/>

---

## 📁 Proje Yapısı

### 🏗️ Sistem Mimarisi

<img src="./public/architecture.svg" alt="Sistem Mimarisi" width="100%"/>

### 📂 Dizin Yapısı

```
gkau/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx               # Root layout
│   │   ├── loading.tsx              # Global loading state
│   │   ├── error.tsx                # Global error boundary
│   │   ├── not-found.tsx            # 404 page
│   │   ├── globals.css              # Global styles
│   │   ├── sitemap.ts               # Auto-generated sitemap
│   │   ├── robots.ts                # robots.txt
│   │   │
│   │   ├── (public)/                # Public pages group
│   │   │   ├── layout.tsx           # Public layout
│   │   │   ├── page.tsx             # Home page
│   │   │   ├── duyurular/           # Announcements
│   │   │   ├── etkinlikler/         # Events
│   │   │   ├── galeri/              # Gallery
│   │   │   ├── hakkimizda/          # About
│   │   │   ├── iletisim/            # Contact
│   │   │   ├── sss/                 # FAQ
│   │   │   └── erisim-engellendi/   # Maintenance page
│   │   │
│   │   ├── admin/                   # Admin panel
│   │   │   ├── giris/               # Login
│   │   │   └── (authenticated)/     # Protected routes
│   │   │       ├── duyurular/       # Manage announcements
│   │   │       ├── etkinlikler/     # Manage events
│   │   │       ├── galeri/          # Manage gallery
│   │   │       ├── ekip/            # Manage team
│   │   │       ├── sponsorlar/      # Manage sponsors
│   │   │       ├── anasayfa/        # Homepage settings
│   │   │       ├── icerikler/       # Page contents
│   │   │       ├── sss/             # FAQ management
│   │   │       └── ayarlar/         # Site settings
│   │   │
│   │   └── api/                     # API routes
│   │       └── turnstile/           # CAPTCHA verification
│   │
│   ├── components/                  # React components
│   │   ├── ui/                      # Base UI components
│   │   ├── layout/                  # Layout components
│   │   ├── home/                    # Homepage sections
│   │   ├── admin/                   # Admin components
│   │   ├── shared/                  # Shared components
│   │   └── motion/                  # Animation components
│   │
│   ├── lib/                         # Utilities
│   │   ├── utils.ts                 # Helper functions
│   │   ├── rate-limit.ts            # Rate limiting
│   │   ├── page-access.ts           # Access control
│   │   └── supabase/                # Supabase clients
│   │       ├── client.ts            # Browser client
│   │       └── server.ts            # Server client
│   │
│   ├── context/                     # React contexts
│   │   └── language-context.tsx     # Language provider
│   │
│   ├── types/                       # TypeScript types
│   │   └── index.ts
│   │
│   └── config/                      # Configuration
│       └── translations.ts          # Translations
│
├── public/                          # Static assets
│   ├── images/
│   └── ...
│
├── supabase_schema.sql              # Database schema
├── next.config.ts                   # Next.js config
├── tailwind.config.ts               # Tailwind config
└── package.json
```

### Klasör Açıklamaları

| Klasör | Açıklama |
|--------|----------|
| `app/(public)/` | Herkese açık sayfalar (anasayfa, duyurular, etkinlikler vb.) |
| `app/admin/` | Admin paneli sayfaları ve kimlik doğrulama |
| `app/api/` | API route'ları (CAPTCHA doğrulama vb.) |
| `components/ui/` | Temel UI bileşenleri (Button, Card, Input vb.) |
| `components/layout/` | Layout bileşenleri (Header, Footer, MobileMenu) |
| `lib/supabase/` | Supabase client yapılandırması |
| `context/` | React Context API sağlayıcıları |
| `types/` | TypeScript tip tanımlamaları |

---

## 🗄️ Veritabanı Şeması

### Tablolar

#### 1. announcements (Duyurular)
```typescript
{
  id: UUID (PK)
  title_tr: string              // Türkçe başlık
  title_en: string | null       // İngilizce başlık
  slug: string (unique)         // URL-friendly identifier
  content_tr: string            // Markdown içerik (TR)
  content_en: string | null     // Markdown içerik (EN)
  excerpt_tr: string | null     // Özet (TR)
  excerpt_en: string | null     // Özet (EN)
  category: string | null       // Kategori
  image_url: string | null      // Kapak görseli
  is_published: boolean         // Yayın durumu
  published_at: timestamp | null // Yayın tarihi
  created_at: timestamp
  updated_at: timestamp
  author_id: UUID | null (FK)   // auth.users referansı
}
```

#### 2. events (Etkinlikler)
```typescript
{
  id: UUID (PK)
  title_tr: string
  title_en: string | null
  slug: string (unique)
  description_tr: string
  description_en: string | null
  location: string | null       // Mekan
  event_date: timestamp         // Etkinlik tarihi
  event_end_date: timestamp | null // Bitiş tarihi
  image_url: string | null
  registration_link: string | null // Kayıt linki
  is_published: boolean
  is_popup: boolean             // Anasayfada popup göster
  created_at: timestamp
  updated_at: timestamp
  author_id: UUID | null (FK)
}
```

#### 3. albums (Galeri Albümleri)
```typescript
{
  id: UUID (PK)
  title_tr: string
  title_en: string | null
  slug: string (unique)
  description_tr: string | null
  description_en: string | null
  cover_image_url: string | null // Albüm kapağı
  created_at: timestamp
}
```

#### 4. photos (Fotoğraflar)
```typescript
{
  id: UUID (PK)
  album_id: UUID (FK)           // albums.id
  url: string                   // Fotoğraf URL'i
  caption_tr: string | null     // Açıklama (TR)
  caption_en: string | null     // Açıklama (EN)
  sort_order: number            // Sıralama
  created_at: timestamp
}
```

#### 5. team_members (Yönetim Kurulu)
```typescript
{
  id: UUID (PK)
  name: string                  // İsim
  role_tr: string               // Pozisyon (TR)
  role_en: string | null        // Pozisyon (EN)
  image_url: string | null      // Fotoğraf
  social_linkedin: string | null // LinkedIn
  social_instagram: string | null // Instagram
  sort_order: number            // Sıralama
  created_at: timestamp
}
```

#### 6. sponsors (Sponsorlar)
```typescript
{
  id: UUID (PK)
  name: string                  // Sponsor adı
  logo_url: string              // Logo URL
  website_url: string | null    // Web sitesi
  order_index: number           // Sıralama
  is_active: boolean            // Aktif/Pasif
  created_at: timestamp
  updated_at: timestamp
}
```

#### 7. site_settings (Site Ayarları)
```typescript
{
  key: string (PK)              // 'stats', 'social_links', 'contact_info', etc.
  value: jsonb                  // JSON veri
  updated_at: timestamp
}
```

#### 8. hero_slides (Anasayfa Slider)
```typescript
{
  id: UUID (PK)
  title_tr: string
  title_en: string | null
  subtitle_tr: string | null
  subtitle_en: string | null
  image_url: string             // Arka plan görseli
  cta_text_tr: string | null    // Buton metni (TR)
  cta_text_en: string | null    // Buton metni (EN)
  cta_link: string | null       // Buton linki
  order_index: number           // Sıralama
  is_active: boolean            // Aktif/Pasif
}
```

#### 9. quick_links (Hızlı Erişim Linkleri)
```typescript
{
  id: UUID (PK)
  title_tr: string
  title_en: string | null
  icon: string                  // 'announcements', 'events', 'gallery', etc.
  link: string                  // URL
  order_index: number
  is_active: boolean
}
```

#### 10. page_contents (Dinamik Sayfa İçerikleri)
```typescript
{
  id: UUID (PK)
  page_slug: string (unique)    // 'hakkimizda', 'iletisim', etc.
  title_tr: string
  title_en: string | null
  content_tr: string            // Markdown içerik
  content_en: string | null
  is_published: boolean
}
```

#### 11. faqs (Sıkça Sorulan Sorular)
```typescript
{
  id: UUID (PK)
  question_tr: string
  question_en: string | null
  answer_tr: string
  answer_en: string | null
  sort_order: number
  is_active: boolean
}
```

#### 12. page_access_control (Sayfa Erişim Kontrolü)
```typescript
{
  id: UUID (PK)
  page_path: string (unique)    // Sayfa yolu (örn: '/duyurular', '/etkinlikler')
  page_name_tr: string          // Sayfa adı (TR)
  page_name_en: string | null   // Sayfa adı (EN)
  is_accessible: boolean        // Erişime açık mı?
  created_at: timestamp
  updated_at: timestamp
}
```
> **Not:** Ana sayfa (`/`) bakım modunda bile her zaman erişilebilir.

#### 13. global_settings (Genel Ayarlar - Boolean)
```typescript
{
  id: UUID (PK)
  setting_key: string (unique)  // Ayar adı (örn: 'maintenance_mode')
  setting_value: boolean         // Boolean değer
  updated_at: timestamp
}
```
> **Not:** Bu tablo boolean tipindeki genel ayarları içerir. Örneğin `maintenance_mode` (bakım modu) gibi açık/kapalı ayarlar burada saklanır.

#### 14. admin_users (Admin Kullanıcıları)
```typescript
{
  user_id: UUID (PK, FK)       // auth.users.id'ye referans
  created_at: timestamp
}
```
> **Not:** Admin yetkilendirme `auth.users` tablosu üzerinden yönetilir. `admin_users` tablosuna bir kullanıcı ID'si eklenerek admin yetkisi verilir.

#### 15. contact_info (İletişim Bilgileri)
```typescript
{
  id: UUID (PK)
  type: string                 // 'email', 'phone', 'address', 'whatsapp', 'maps'
  value_tr: string            // Değer (TR)
  value_en: string | null     // Değer (EN)
  icon: string                // İkon adı
  is_primary: boolean         // Birincil iletişim
  is_active: boolean
  order_index: number
  created_at: timestamp
  updated_at: timestamp
}
```

#### 16. footer_links (Footer Linkleri)
```typescript
{
  id: UUID (PK)
  section: string             // 'quick_links', 'legal', 'social'
  title_tr: string
  title_en: string | null
  url: string
  order_index: number
  is_active: boolean
  show_on_contact_page: boolean
  created_at: timestamp
  updated_at: timestamp
}
```

#### 17. footer_settings (Footer Ayarları)
```typescript
{
  id: UUID (PK)
  logo_url: string | null
  description_tr: string | null
  description_en: string | null
  copyright_text_tr: string
  copyright_text_en: string
  show_social_links: boolean
  show_contact_info: boolean
  show_recent_news: boolean
  is_active: boolean
  created_at: timestamp
  updated_at: timestamp
}
```

#### 18. social_links (Sosyal Medya Linkleri)
```typescript
{
  id: UUID (PK)
  platform: string            // 'instagram', 'tiktok', 'linkedin', 'facebook', 'youtube', 'twitter'
  url: string
  icon: string
  order_index: number
  is_active: boolean
  show_on_contact_page: boolean
  created_at: timestamp
  updated_at: timestamp
}
```

### RLS (Row Level Security) Politikaları

Tüm tablolarda **RLS aktiftir**:

| Rol | Yetkiler | Açıklama |
|-----|----------|----------|
| **Public** | SELECT (sadece `is_published = true`) | Herkese açık içerikleri okuyabilir |
| **Admin** | ALL | `admin_users` tablosundaki kullanıcılar tam yetkili |

**Örnek Politika:**
```sql
-- Public: Yayınlanmış içerikleri oku
CREATE POLICY "Public: read published" ON announcements
  FOR SELECT
  USING (is_published = true);

-- Admin: Tüm yetkiler (admin_users tablosu kontrolü)
CREATE POLICY "Admin: full access" ON announcements
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE user_id = auth.uid()
    )
  );
```

---

## 🔧 Ortam Değişkenleri

`.env.local` dosyası oluşturun:

### Zorunlu Değişkenler

| Değişken | Açıklama | Örnek Değer |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase proje URL | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | `eyJhbGciOiJIUzI1NiIs...` |
| `NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY` | CAPTCHA site key | `0x4AAAA...` |
| `CLOUDFLARE_TURNSTILE_SECRET_KEY` | CAPTCHA secret | `0x4AAAA...` |

### Opsiyonel Değişkenler

| Değişken | Açıklama | Varsayılan |
|----------|----------|------------|
| `NEXT_PUBLIC_SITE_URL` | Site URL | `http://localhost:3000` |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis URL | - |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis token | - |

### Örnek `.env.local` Dosyası

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh12345678.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Cloudflare Turnstile (CAPTCHA)
NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY=0x4AAAAAA...
CLOUDFLARE_TURNSTILE_SECRET_KEY=0x4AAAAAA...

# Site URL
NEXT_PUBLIC_SITE_URL=https://gkau.altinbas.edu.tr

# Upstash Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here
```

---

## 🚀 Kurulum

### Gereksinimler

- **Node.js**: 18.x veya üzeri
- **npm**: 9.x veya üzeri (veya yarn/pnpm)
- **Supabase hesabı**: [supabase.com](https://supabase.com)

### Adım Adım Kurulum

#### 1. Repoyu Klonlayın
```bash
git clone https://github.com/kullaniciadi/gkau.git
cd gkau
```

#### 2. Bağımlılıkları Yükleyin
```bash
npm install
# veya
yarn install
# veya
pnpm install
```

#### 3. Ortam Değişkenlerini Yapılandırın
```bash
cp .env.example .env.local
```

`.env.local` dosyasını düzenleyin ve kendi değerlerinizi girin:
- Supabase URL ve anon key
- Cloudflare Turnstile anahtarları
- Site URL

#### 4. Veritabanı Şemasını Yükleyin

1. [Supabase Dashboard](https://app.supabase.com)'a gidin
2. SQL Editor'ü açın
3. `supabase_schema.sql` dosyasının içeriğini kopyalayıp çalıştırın
4. RLS politikalarının oluştuğundan emin olun

#### 5. Admin Kullanıcısı Oluşturun

Admin paneline erişim için önce Supabase Auth ile kullanıcı oluşturun, sonra admin yetkisi verin:

```sql
-- 1. Önce Supabase Dashboard → Authentication → Users'den
--    kullanıcı oluşturun veya mevcut kullanıcının UUID'sini alın

-- 2. Admin yetkisi verin (kullanıcı UUID'sini kullanarak)
INSERT INTO admin_users (user_id)
VALUES ('kullanıcı-uuid-buraya');

-- 3. Admin kullanıcılarını listeleme
SELECT au.id, au.email, au.created_at
FROM admin_users adu
JOIN auth.users au ON adu.user_id = au.id;

-- 4. Admin yetkisi kaldırma
DELETE FROM admin_users WHERE user_id = 'kullanıcı-uuid-buraya';
```

> **Not:** Admin yetkilendirme `public.admin_users` tablosu üzerinden çalışır. Sadece bu tabloda kayıtlı kullanıcılar admin paneline erişebilir.

#### 6. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın.

---

## 📝 Kullanılabilir Komutlar

```bash
# Geliştirme sunucusu başlat (port 3000)
npm run dev

# Production build oluştur
npm run build

# Production sunucusu başlat
npm start

# Kod lint kontrolü
npm run lint

# TypeScript tip kontrolü
npx tsc --noEmit
```

---

## 🔐 Admin Paneli

<img src="./public/admin-features.svg" alt="Admin Panel Özellikleri" width="100%"/>

### Giriş URL
```
http://localhost:3000/admin/giris
```

### Admin Paneli Modülleri

| Bölüm | Açıklama |
|-------|----------|
| **Dashboard** | Genel istatistikler ve hızlı erişim |
| **Duyurular** | Duyuru ekleme, düzenleme, silme |
| **Etkinlikler** | Etkinlik yönetimi ve popup ayarları |
| **Galeri** | Albüm ve fotoğraf yönetimi |
| **Ekip** | Yönetim kurulu üyeleri yönetimi |
| **Sponsorlar** | Sponsor ve iş birlikleri yönetimi |
| **Anasayfa** | Hero slider ve hızlı erişim linkleri |
| **İçerikler** | Dinamik sayfa içerikleri (Hakkımızda, İletişim vb.) |
| **SSS** | Sıkça sorulan sorular yönetimi |
| **Ayarlar** | Site ayarları ve bakım modu |

### Markdown Editör
Admin panelinde içerikler için zengin metin editörü kullanılır:
- **Bold**, *italic*, ~~strikethrough~~ desteği
- Başlık (H1-H6) desteği
- Liste (ordered/unordered)
- Link ve görsel ekleme
- Blok alıntılar
- Kod blokları

---

## 🛡️ Güvenlik

### CSP (Content Security Policy)

```typescript
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' blob: data: https:",
      "font-src 'self'",
      "connect-src 'self' https://*.supabase.co",
    ].join('; '),
  },
];
```

### Rate Limiting

Upstash Redis ile rate limiting:
- **Login**: 5 deneme / 15 dakika
- **API**: 100 istek / dakika
- **Genel**: 1000 istek / 10 dakika

### Row Level Security (RLS)

Tüm tablolarda aktif:
- ✅ Public: Sadece yayınlanmış içerik
- ✅ Admin: UUID bazlı yetkilendirme
- ✅ Auth: Supabase Auth ile doğrulama

### CAPTCHA (Cloudflare Turnstile)

Admin girişinde bot koruması:
- Client: Turnstile widget
- Server: `/api/turnstile` endpoint ile doğrulama
- Kullanıcı doğrulaması gerektirir

---

## 🔍 SEO ve Performans

### Meta Tag'ler

Her sayfa dinamik meta tag'ler içerir:
```tsx
export const metadata: Metadata = {
  title: 'Duyurular | Genç Kalite Kulübü',
  description: 'Altınbaş Üniversitesi Genç Kalite Kulübü duyuruları',
  openGraph: {
    title: 'Duyurular',
    description: 'Kulübümüzün son duyuruları',
    images: ['/og-image.jpg'],
  },
};
```

### Sitemap

Otomatik oluşturulan `sitemap.ts`:
- Statik sayfalar
- Dinamik duyurular
- Dinamik etkinlikler
- Dinamik galeri albümleri

### ISR (Incremental Static Regeneration)

```tsx
// Sayfalarda ISR kullanımı
export const revalidate = 300; // 5 dakikada bir yeniden oluştur
```

### Image Optimization

Next.js Image component kullanımı:
- Otomatik format dönüşümü (WebP, AVIF)
- Responsive görüntüler
- Lazy loading
- Placeholder blur

### Core Web Vitals

- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1

---

## 🕵️‍♂️ Gizli Easter Egg Dokümantasyonu 

Bu proje içerisinde gizli bir "Easter Egg" (ASCII Art sürprizi) yapısı bulunmaktadır.

### Özellik Detayları

- **Konum:** `src/components/layout/Footer.tsx` dosyasında yer alır. Sayfanın en altındaki "Tüm hakları saklıdır." cümlesinin sonundaki nokta (`.`) tıklanabilir (span etiketine bağlı) bir tetikleyicidir.
- **Aktive Etme Şartı:** Bu tetikleyici sadece `/hakkimizda` ve `/en/hakkimizda` sayfalarında çalışır. Başka sayfalardaki tıklamalara tepki vermez.
- **Şifre Ekranı:** Noktaya tıklandığında `window.prompt` çıkar. Şifrenin ne olduğu kaynak kodlarının hiçbir yerinde yazmaz, dışarıdan sadece bir prompt gözükür.

### Güvenlik ve Gizleme Yöntemleri
(Supabase) aktarılmıştır ve gizlenmiştir:

1. **Şifre Gizliliği:** Şifre kodun içinde hiçbir formda (düz metin veya Unicode) BULUNMAZ. `window.prompt` ile girilen değer **SHA-256 algoritmasıyla** anında kriptolanır. Böylece bundle kaynak kodları incelendiğinde asıl şifre bulunamaz, tahmin edilemez.
2. **DOM İşleme Gizliliği (Conditional Rendering):** Şifre doğru girilene kadar ASCII Art ve onu barındıran tam ekranlık kutu tarayıcının DOM ağacında bulunmaz. "Kaynağı Görüntüle" yapıldığında sitede hiçbir iz bulunamaz.
3. **Veritabanı Saklama (Supabase):** Çıkacak olan ASCII Art uygulamanın hiçbir dosyasında (source kodunda) bulunmaz. Sadece şifre girildiğinde, o şifrenin kriptolanmış hali (hash); `easter_egg_config` isimli Supabase tablosundaki `key` ile aynıysa değer veritabanından çekilir ve `atob()` fonksiyonuyla UI'a dökülür. Hatalı şifrede arka planda hiç tepki vermeden (sessizce) başarısız olur.


Eğer projede Footer.tsx üzerinde bir düzenleme yapıyorsan:
- Sistemde var olan `window.prompt` modülünü veya o `span` elementini bozma.
- Şifreyi şifreleyen `crypto.subtle.digest('SHA-256', ...)` bloğunu asla silme veya izlerini değiştirip düz metin entegre etme.
- `localSupabase.from('easter_egg_config')` sorgusunu silme veya refactor etme.
- Easter egg için kullanılan `transform scale` gibi stil tasarımlarına dokunma!

---

## 👥 Katılımcılar

Bu proje **Altınbaş Üniversitesi Genç Kalite Kulübü** tarafından geliştirilmiştir.

| Rol | İsim | İletişim |
|-----|------|----------|
| **Proje Sahibi** | Batuhan Dede | batuhdede@gmail.com |
| **Üniversite** | Altınbaş Üniversitesi | [altinbas.edu.tr](https://altinbas.edu.tr) |

---

## 📄 Lisans

MIT License - [LICENSE](./LICENSE) dosyasına bakınız

---

<p align="center">
  Made with ❤️ by <strong>Altınbaş Genç Kalite Kulübü</strong>
</p>

<p align="center">
  <a href="https://altinbas.edu.tr">Altınbaş Üniversitesi</a> • 
  <a href="mailto:genckalitekulubu@altinbas.edu.tr">İletişim</a>
</p>
