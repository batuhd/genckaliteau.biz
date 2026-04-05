# Altınbaş Genç Kalite Kulübü Web Sitesi

> Altınbaş Üniversitesi Genç Kalite Kulübü resmi web sitesi - Next.js 16 + React 19 + Supabase

[![Next.js](https://img.shields.io/badge/Next.js-16.2.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)

---

## 📚 İçindekiler

1. [Proje Hakkında](#proje-hakkında)
2. [Teknoloji Stack'i](#teknoloji-stacki)
3. [Mimari ve Yapı](#mimari-ve-yapı)
4. [Klasör Yapısı](#klasör-yapısı)
5. [Veritabanı Şeması](#veritabanı-şeması)
6. [Routing Sistemi](#routing-sistemi)
7. [Component Mimarisi](#component-mimarisi)
8. [State Management](#state-management)
9. [Kimlik Doğrulama](#kimlik-doğrulama)
10. [Uluslararasılaştırma](#uluslararasılaştırma)
11. [Styling Sistemi](#styling-sistemi)
12. [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)
13. [Ortam Değişkenleri](#ortam-değişkenleri)
14. [Güvenlik](#güvenlik)
15. [Deployment](#deployment)

---

## Proje Hakkında

Altınbaş Genç Kalite Kulübü web sitesi, kulübün faaliyetlerini, etkinliklerini, duyurularını ve ekibini tanıtan modern, hızlı ve SEO dostu bir web uygulamasıdır.

### Özellikler

- 🏠 **Dinamik Anasayfa**: Hero slider, son duyurular, yaklaşan etkinlikler, galeri önizleme, istatistikler ve sponsorlar
- 📢 **Duyuru Sistemi**: Kategori bazlı duyurular, detay sayfaları, tarih filtresi
- 📅 **Etkinlik Takvimi**: Yaklaşan ve geçmiş etkinlikler, detay sayfaları, kayıt linkleri
- 🖼️ **Fotoğraf Galerisi**: Albüm bazlı organizasyon, lightbox görüntüleme
- 👥 **Ekip Tanıtımı**: Yönetim kurulu üyeleri, sosyal medya linkleri
- 🌍 **Çift Dil Desteği**: Türkçe (TR) ve İngilizce (EN)
- 🔐 **Admin Paneli**: Tam yetkili içerik yönetimi
- ⚡ **Yüksek Performans**: ISR (Incremental Static Regeneration), lazy loading, skeleton loading
- 🔍 **SEO Optimizasyonu**: Meta tag'ler, Open Graph, sitemap.xml, robots.txt
- 📱 **Responsive Tasarım**: Mobil, tablet ve desktop uyumlu

---

## Teknoloji Stack'i

### Core Framework
- **Next.js 16.2.2** - React framework (App Router)
- **React 19.2.4** - UI library
- **TypeScript 5.x** - Type safety

### Styling
- **Tailwind CSS 4.x** - Utility-first CSS framework
- **CSS Variables** - Tema renkleri ve değişkenler
- **Framer Motion** - Animasyonlar

### Backend & Database
- **Supabase** - PostgreSQL database + Auth
- **@supabase/ssr** - Server-side rendering için Supabase client
- **@supabase/supabase-js** - Supabase JavaScript client

### UI Components
- **Lucide React** - Icon library
- **Sonner** - Toast notifications
- **shadcn/ui** - Base component structure

### Form & Validation
- **Zod** - Schema validation
- **React Hook Form** - Form management (opsiyonel)

### Content
- **React Markdown** - Markdown rendering
- **Rehype Sanitize** - XSS koruması
- **Remark Breaks** - Line break desteği

### Analytics & Monitoring
- **Vercel Analytics** - Web analytics

### Security
- **Cloudflare Turnstile** - CAPTCHA (bot protection)

---

## Mimari ve Yapı

### App Router Mimarisi

Proje Next.js 16 App Router kullanır. App Router, React Server Components (RSC) ve dosya sistemine dayalı routing sunar.

```
App Router Mantığı:
├── Her klasör bir route segment'i temsil eder
├── page.tsx = Route'un UI'si
├── layout.tsx = Nested layouts
├── loading.tsx = Loading UI (Suspense)
├── error.tsx = Error handling
├── not-found.tsx = 404 sayfası
├── route.ts = API endpoint
└── (group) = Route gruplama (URL'de görünmez)
```

### Server vs Client Components

**Server Components (Varsayılan):**
- Veritabanı sorguları (Supabase)
- Metadata export'u (SEO)
- Static/Dynamic rendering
- `async/await` desteği
- Sunucuda çalışır, client'a HTML gönderir

**Client Components (`'use client'`):**
- React hooks (useState, useEffect)
- Browser API'leri (localStorage, window)
- Event handlers (onClick, onSubmit)
- Client-side state management

**Geçiş Kuralı:**
- Sayfa seviyesinde veri çekme → Server Component
- Interaktif UI elemanları → Client Component
- Animasyonlar → Client Component

---

## Klasör Yapısı

```
gkau/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx               # Root layout (HTML, fonts, providers)
│   │   ├── loading.tsx              # Global loading state
│   │   ├── error.tsx                # Global error boundary
│   │   ├── not-found.tsx            # 404 page
│   │   ├── globals.css              # Global styles + Tailwind
│   │   ├── sitemap.ts               # Auto-generated sitemap
│   │   ├── robots.ts                # robots.txt
│   │   │
│   │   ├── (public)/                # Public pages group
│   │   │   ├── layout.tsx           # Public layout (Header + Footer)
│   │   │   ├── page.tsx             # Home page
│   │   │   ├── loading.tsx          # Home page loading skeleton
│   │   │   ├── duyurular/
│   │   │   │   ├── page.tsx         # Announcements list
│   │   │   │   ├── [slug]/
│   │   │   │   │   └── page.tsx     # Announcement detail
│   │   │   │   └── loading.tsx
│   │   │   ├── etkinlikler/
│   │   │   │   ├── page.tsx         # Events list
│   │   │   │   ├── [slug]/
│   │   │   │   │   └── page.tsx     # Event detail
│   │   │   │   └── loading.tsx
│   │   │   ├── galeri/
│   │   │   │   ├── page.tsx         # Gallery list
│   │   │   │   ├── [slug]/
│   │   │   │   │   └── page.tsx     # Album detail
│   │   │   │   └── loading.tsx
│   │   │   ├── hakkimizda/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx
│   │   │   ├── iletisim/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx
│   │   │   ├── sss/
│   │   │   │   ├── page.tsx         # FAQ (Client Component)
│   │   │   │   └── metadata.ts      # Metadata export
│   │   │   └── erisim-engellendi/
│   │   │       └── page.tsx         # Maintenance mode page
│   │   │
│   │   ├── admin/                   # Admin routes
│   │   │   ├── giris/
│   │   │   │   └── page.tsx         # Admin login
│   │   │   └── (authenticated)/     # Protected routes group
│   │   │       ├── layout.tsx       # Auth check layout
│   │   │       ├── layout-client.tsx
│   │   │       ├── page.tsx         # Admin dashboard
│   │   │       ├── duyurular/
│   │   │       │   ├── page.tsx     # Manage announcements
│   │   │       │   ├── yeni/
│   │   │       │   │   └── page.tsx # Create announcement
│   │   │       │   └── [id]/
│   │   │       │       └── page.tsx # Edit announcement
│   │   │       ├── etkinlikler/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── yeni/
│   │   │       │   └── [id]/
│   │   │       ├── galeri/
│   │   │       │   └── page.tsx
│   │   │       ├── ekip/
│   │   │       │   └── page.tsx
│   │   │       ├── sponsorlar/
│   │   │       │   └── page.tsx
│   │   │       ├── anasayfa/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── slider/
│   │   │       │   └── hizli-erisim/
│   │   │       ├── icerikler/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── [slug]/
│   │   │       │   ├── iletisim/
│   │   │       │   └── footer/
│   │   │       ├── sss/
│   │   │       │   └── page.tsx
│   │   │       └── ayarlar/
│   │   │           ├── page.tsx
│   │   │           └── erisim/
│   │   │               └── page.tsx
│   │   │
│   │   └── api/                     # API Routes
│   │       └── turnstile/
│   │           └── route.ts         # CAPTCHA verification
│   │
│   ├── components/                  # React Components
│   │   ├── ui/                      # Base UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Pagination.tsx
│   │   │   └── Skeleton.tsx         # Loading states
│   │   │
│   │   ├── layout/                  # Layout components
│   │   │   ├── Header.tsx           # Navigation header
│   │   │   ├── Footer.tsx           # Site footer
│   │   │   └── MobileMenu.tsx       # Mobile navigation
│   │   │
│   │   ├── home/                    # Homepage sections
│   │   │   ├── HeroSlider.tsx       # Hero carousel
│   │   │   ├── SponsorsCarousel.tsx # Sponsors section
│   │   │   ├── EventPopup.tsx       # Event popup modal
│   │   │   ├── EventPopupWrapper.tsx
│   │   │   └── QuickLinks.tsx
│   │   │
│   │   ├── admin/                   # Admin components
│   │   │   ├── AdminSidebar.tsx     # Admin navigation
│   │   │   └── MarkdownEditor.tsx   # WYSIWYG editor
│   │   │
│   │   ├── shared/                  # Shared components
│   │   │   ├── MarkdownRenderer.tsx
│   │   │   └── LanguageSwitcher.tsx
│   │   │
│   │   ├── contact/
│   │   │   └── ContactForm.tsx
│   │   │
│   │   └── motion/                  # Animation components
│   │       └── FadeIn.tsx           # Scroll animations
│   │
│   ├── lib/                         # Utility functions
│   │   ├── utils.ts                 # cn() and helpers
│   │   ├── error-messages.ts        # Error handling
│   │   ├── rate-limit.ts            # Rate limiting
│   │   ├── page-access.ts           # Page access control
│   │   └── supabase/
│   │       ├── client.ts            # Browser client
│   │       └── server.ts            # Server client
│   │
│   ├── context/                     # React Contexts
│   │   └── language-context.tsx     # Language provider
│   │
│   ├── types/                       # TypeScript types
│   │   └── index.ts                 # All type definitions
│   │
│   └── config/                      # Configuration
│       └── translations.ts          # Translation constants
│
├── public/                          # Static assets
│   ├── images/
│   │   └── logo.png
│   └── ...
│
├── src/proxy.ts                     # Proxy server (custom)
├── supabase_schema.sql              # Database schema
├── next.config.ts                   # Next.js config
├── tailwind.config.ts               # Tailwind config
└── package.json
```

---

## Veritabanı Şeması

### Supabase PostgreSQL Tabloları

#### 1. announcements (Duyurular)
```typescript
{
  id: UUID
  title_tr: string           // Türkçe başlık
  title_en: string | null    // İngilizce başlık
  slug: string               // URL-friendly identifier
  content_tr: string         // Markdown içerik
  content_en: string | null
  excerpt_tr: string | null  // Özet
  excerpt_en: string | null
  category: string | null
  image_url: string | null
  is_published: boolean
  published_at: Date | null
  created_at: Date
  updated_at: Date
  author_id: UUID | null     // auth.users referansı
}
```

#### 2. events (Etkinlikler)
```typescript
{
  id: UUID
  title_tr: string
  title_en: string | null
  slug: string
  description_tr: string
  description_en: string | null
  location: string | null
  event_date: Date           // Etkinlik tarihi
  event_end_date: Date | null
  image_url: string | null
  registration_link: string | null
  is_published: boolean
  is_popup: boolean          // Anasayfada popup göster
  created_at: Date
  updated_at: Date
  author_id: UUID | null
}
```

#### 3. albums (Galeri Albümleri)
```typescript
{
  id: UUID
  title_tr: string
  title_en: string | null
  slug: string
  description_tr: string | null
  description_en: string | null
  cover_image_url: string | null
  created_at: Date
}
```

#### 4. photos (Fotoğraflar)
```typescript
{
  id: UUID
  album_id: UUID             // albums.id (FK)
  url: string
  caption_tr: string | null
  caption_en: string | null
  sort_order: number
  created_at: Date
}
```

#### 5. team_members (Yönetim Kurulu)
```typescript
{
  id: UUID
  name: string
  role_tr: string
  role_en: string | null
  image_url: string | null
  social_linkedin: string | null
  social_instagram: string | null
  sort_order: number
  created_at: Date
}
```

#### 6. sponsors (Sponsorlar & İş Birlikleri)
```typescript
{
  id: UUID
  name: string
  logo_url: string
  website_url: string | null
  order_index: number
  is_active: boolean
  created_at: Date
  updated_at: Date
}
```

#### 7. site_settings (Site Ayarları)
```typescript
{
  key: string               // 'stats', 'social_links', 'contact_info', etc.
  value: JSONB              // Key-value store
  updated_at: Date
}
```

#### 8. hero_slides (Anasayfa Slider)
```typescript
{
  id: UUID
  title_tr: string
  title_en: string | null
  subtitle_tr: string | null
  subtitle_en: string | null
  image_url: string
  cta_text_tr: string | null
  cta_text_en: string | null
  cta_link: string | null
  order_index: number
  is_active: boolean
}
```

#### 9. quick_links (Hızlı Erişim Linkleri)
```typescript
{
  id: UUID
  title_tr: string
  title_en: string | null
  icon: 'announcements' | 'events' | 'gallery' | etc.
  link: string
  order_index: number
  is_active: boolean
}
```

#### 10. page_contents (Dinamik Sayfa İçerikleri)
```typescript
{
  id: UUID
  page_slug: string         // 'hakkimizda', 'iletisim', etc.
  title_tr: string
  title_en: string | null
  content_tr: string
  content_en: string | null
  is_published: boolean
}
```

#### 11. faqs (Sıkça Sorulan Sorular)
```typescript
{
  id: UUID
  question_tr: string
  question_en: string | null
  answer_tr: string
  answer_en: string | null
  sort_order: number
  is_active: boolean
}
```

### RLS (Row Level Security) Politikaları

Tüm tablolarda RLS aktiftir:
- **Public**: Sadece yayınlanmış (`is_published = true`) içerikleri okuyabilir
- **Admin**: Belirli UUID'ye sahip kullanıcı tam yetkilidir
- **Auth**: Supabase Auth ile kullanıcı doğrulama

---

## Routing Sistemi

### Route Yapısı

```
/                          → Anasayfa
├── duyurular              → Duyuru listesi
│   └── [slug]             → Duyuru detay
├── etkinlikler            → Etkinlik listesi
│   └── [slug]             → Etkinlik detay
├── galeri                 → Galeri listesi
│   └── [slug]             → Albüm detay
├── hakkimizda             → Hakkımızda sayfası
├── iletisim               → İletişim sayfası
├── sss                    → Sıkça sorulan sorular
├── admin                  → Admin paneli
│   ├── giris              → Login sayfası
│   └── (authenticated)    → Korumalı rotalar
│       ├── duyurular      → Duyuru yönetimi
│       ├── etkinlikler    → Etkinlik yönetimi
│       ├── galeri         → Galeri yönetimi
│       ├── ekip           → Ekip yönetimi
│       ├── sponsorlar     → Sponsor yönetimi
│       ├── anasayfa       → Anasayfa ayarları
│       ├── icerikler      → Sayfa içerikleri
│       ├── sss            → FAQ yönetimi
│       └── ayarlar        → Site ayarları
└── api                    → API endpoint'leri
    └── turnstile          → CAPTCHA doğrulama
```

### Dynamic Routes

**[slug]** - URL-friendly identifier:
- `/duyurular/yeni-donem-basliyor`
- `/etkinlikler/kalite-calistayi-2024`
- `/galeri/mezuniyet-toreni-2024`

Slug oluşturma: `title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')`

---

## Component Mimarisi

### Server Components (Varsayılan)

Veri çeken ve statik içerik render eden componentler:

```tsx
// page.tsx - Server Component
import { createClient } from '@/lib/supabase/server';

export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.from('announcements').select('*');
  
  return <AnnouncementList data={data} />;
}
```

### Client Components

Interaktif componentler:

```tsx
// EventPopup.tsx - Client Component
'use client';

import { useState, useEffect } from 'react';

export function EventPopup() {
  const [isOpen, setIsOpen] = useState(false);
  
  useEffect(() => {
    // Client-side logic
  }, []);
  
  return <div>...</div>;
}
```

### Component Kategorileri

| Kategori | Açıklama | Örnek |
|----------|----------|-------|
| `ui/` | Temel UI elementleri | Button, Card, Input |
| `layout/` | Layout componentleri | Header, Footer |
| `home/` | Anasayfa sectionları | HeroSlider, SponsorsCarousel |
| `admin/` | Admin panel componentleri | AdminSidebar, MarkdownEditor |
| `shared/` | Paylaşılan componentler | MarkdownRenderer |
| `motion/` | Animasyon componentleri | FadeIn |

---

## State Management

### React Context API

Dil yönetimi için Context kullanılır:

```tsx
// context/language-context.tsx
export const LanguageContext = createContext<LanguageContextType>({
  lang: 'tr',
  setLang: () => {},
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('tr');
  
  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}
```

### Local State

Component-level state için `useState`:

```tsx
const [isLoading, setIsLoading] = useState(false);
const [data, setData] = useState([]);
```

### Server State

Supabase'den gelen veri Server Component'lerde çekilir ve props olarak aktarılır.

---

## Kimlik Doğrulama

### Supabase Auth

Admin paneli için Supabase Authentication kullanılır:

```tsx
// Admin layout'ta auth kontrolü
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/admin/giris');
  }
  
  return children;
}
```

### RLS ile Yetkilendirme

Veritabanı seviyesinde güvenlik:

```sql
CREATE POLICY "Admin: full access" ON table_name
  FOR ALL
  USING (auth.uid() = 'ADMIN_UUID'::uuid);
```

---

## Uluslararasılaştırma

### Dil Yapısı

- **TR** (Türkçe) - Varsayılan
- **EN** (English) - İkincil dil

### Çeviri Sistemi

```tsx
// Her sayfa kendi translation objesini tanımlar
const translations = {
  tr: { title: 'Hakkımızda', ... },
  en: { title: 'About Us', ... }
};

// URL'den dil parametresi alınır
const lang = searchParams.lang === 'en' ? 'en' : 'tr';
const t = translations[lang];
```

### URL Dil Yönetimi

- `/page` → Türkçe (varsayılan)
- `/page?lang=en` → İngilizce

---

## Styling Sistemi

### Tailwind CSS v4

```css
/* globals.css - Tailwind v4 ile CSS-based config */
@theme {
  --color-primary: #1B2A4A;
  --color-accent: #E31837;
  --color-gold: #C9A227;
  --color-surface: #FFFFFF;
  --color-bg: #F7F9FC;
}
```

### CSS Variables

```css
:root {
  --font-body: 'Inter', sans-serif;
  --font-heading: 'Outfit', sans-serif;
  --color-primary: #1B2A4A;
  --color-accent: #E31837;
}
```

### Utility Classes

```tsx
// Örnek kullanım
<div className="container-altinbas py-16 bg-[#F7F9FC]">
  <h1 className="font-heading font-bold text-3xl text-[#1B2A4A]">
    Başlık
  </h1>
</div>
```

### Custom Classes

`globals.css` içinde tanımlanmış:
- `.container-altinbas` - Max-width container
- `.btn-primary` - Primary button styles
- `.card-hover` - Card hover effects

---

## Kurulum ve Çalıştırma

### Gereksinimler

- Node.js 18+
- npm veya yarn
- Supabase hesabı

### Adım Adım Kurulum

```bash
# 1. Repoyu klonlayın
git clone https://github.com/kullaniciadi/gkau.git
cd gkau

# 2. Bağımlılıkları yükleyin
npm install

# 3. Ortam değişkenlerini oluşturun
cp .env.example .env.local

# 4. .env.local dosyasını düzenleyin
# (Aşağıdaki Ortam Değişkenleri bölümüne bakın)

# 5. Veritabanı şemasını Supabase'e yükleyin
# supabase_schema.sql dosyasını SQL Editor'de çalıştırın

# 6. Geliştirme sunucusunu başlatın
npm run dev

# 7. Tarayıcıda açın
open http://localhost:3000
```

### Build

```bash
# Production build
npm run build

# Production sunucu
npm start
```

---

## Ortam Değişkenleri

`.env.local` dosyası oluşturun:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...

# Cloudflare Turnstile (CAPTCHA)
NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY=0x4AAAA...
CLOUDFLARE_TURNSTILE_SECRET_KEY=0x4AAAA...

# Site URL (Production için)
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

### Değişken Açıklamaları

| Değişken | Açıklama | Gerekli | Nerede Kullanılır |
|----------|----------|---------|-------------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase proje URL | ✅ | Database bağlantısı |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | ✅ | Auth ve DB queries |
| `NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY` | CAPTCHA site key | ✅ | Admin login form |
| `CLOUDFLARE_TURNSTILE_SECRET_KEY` | CAPTCHA secret | ✅ | API doğrulama |
| `NEXT_PUBLIC_SITE_URL` | Site URL | ❌ | Sitemap, OG tags |

---

## Güvenlik

### Güvenlik Başlıkları (next.config.ts)

```typescript
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self' ...",
  },
];
```

### CAPTCHA (Turnstile)

Admin girişinde bot koruması:
- Client: Turnstile widget
- Server: `/api/turnstile` endpoint ile doğrulama

### RLS (Row Level Security)

Her tabloda aktif:
- Public: Sadece yayınlanmış içerik
- Admin: UUID bazlı yetkilendirme

### XSS Koruması

- Markdown içerik `rehype-sanitize` ile temizlenir
- Input validasyonu (Zod)
- CSP headers

---

## Deployment

### Vercel (Önerilen)

```bash
# Vercel CLI ile
npm i -g vercel
vercel

# GitHub entegrasyonu ile otomatik deploy
```

### Ortam Değişkenleri (Vercel Dashboard)

Vercel Dashboard > Project Settings > Environment Variables:
- Tüm `NEXT_PUBLIC_*` değişkenlerini ekle
- `CLOUDFLARE_TURNSTILE_SECRET_KEY` (Secret)

### Build Settings

```json
{
  "framework": "nextjs",
  "buildCommand": "next build",
  "outputDirectory": ".next"
}
```

### ISR (Incremental Static Regeneration)

```tsx
// Sayfalarda ISR kullanımı
export const revalidate = 300; // 5 dakikada bir yeniden oluştur
```

---

## API Referansı

### Supabase Client

**Server Component:**
```tsx
import { createClient } from '@/lib/supabase/server';
const supabase = await createClient();
```

**Client Component:**
```tsx
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
```

### Örnek Queries

```typescript
// Tüm duyurular
const { data } = await supabase
  .from('announcements')
  .select('*')
  .eq('is_published', true)
  .order('published_at', { ascending: false });

// Tek duyuru
const { data } = await supabase
  .from('announcements')
  .select('*')
  .eq('slug', params.slug)
  .single();

// Insert
const { data, error } = await supabase
  .from('announcements')
  .insert({ title_tr: 'Başlık', ... });

// Update
const { error } = await supabase
  .from('announcements')
  .update({ title_tr: 'Yeni Başlık' })
  .eq('id', id);

// Delete
const { error } = await supabase
  .from('announcements')
  .delete()
  .eq('id', id);
```

---

## Troubleshooting

### Sık Karşılaşılan Hatalar

**1. "Module not found" hatası:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**2. Supabase bağlantı hatası:**
- `.env.local` dosyasını kontrol edin
- Supabase URL ve key doğruluğunu kontrol edin

**3. Build hatası:**
```bash
npm run lint
# Hataları düzeltin
npm run build
```

**4. TypeScript hataları:**
```bash
npx tsc --noEmit
# Hataları kontrol edin
```

---

## Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun: `git checkout -b feature/amazing-feature`
3. Değişiklikleri commit edin: `git commit -m 'feat: Add amazing feature'`
4. Branch'e push yapın: `git push origin feature/amazing-feature`
5. Pull Request açın

### Commit Formatı

- `feat:` Yeni özellik
- `fix:` Hata düzeltmesi
- `docs:` Dokümantasyon
- `style:` Kod formatı
- `refactor:` Refactoring
- `perf:` Performans
- `test:` Testler
- `chore:` Bakım

---

## Lisans

MIT License - [LICENSE](./LICENSE) dosyasına bakınız

---

## İletişim

- **Proje Sahibi:** Batuhan Dede
- **E-posta:** batuhdede@gmail.com
- **Üniversite:** Altınbaş Üniversitesi

<p align="center">
  Made with ❤️ by Altınbaş Genç Kalite Kulübü
</p>
