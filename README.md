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
- [Veritabanı Mimarisi](#veritabanı-mimarisi)
  - [Şema Diyagramları](#şema-diyagramları)
  - [public Şeması](#public-şeması)
  - [auth Şeması](#auth-şeması)
  - [storage Şeması](#storage-şeması)
  - [realtime Şeması](#realtime-şeması)
  - [extensions Şeması](#extensions-şeması)
  - [net Şeması](#net-şeması)
  - [supabase_functions Şeması](#supabase_functions-şeması)
  - [vault Şeması](#vault-şeması)
- [Veritabanı Şeması (Detaylı)](#veritabanı-şeması-detaylı)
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

## 🗄️ Veritabanı Mimarisi

Bu bölümde Supabase PostgreSQL veritabanının tüm şemaları, tabloları ve ilişkileri detaylı olarak açıklanmaktadır.

### Şema Diyagramları

Supabase veritabanı 8 farklı şema altında organize edilmiştir:

| Şema | Açıklama | Tablo Sayısı |
|------|----------|--------------|
| **[public](#public-şeması)** | Ana uygulama tabloları | 18+ |
| **[auth](#auth-şeması)** | Kimlik doğrulama ve yetkilendirme | 25+ |
| **[storage](#storage-şeması)** | Dosya depolama ve yönetimi | 8+ |
| **[realtime](#realtime-şeması)** | Gerçek zamanlı mesajlaşma | 2+ |
| **[extensions](#extensions-şeması)** | PostgreSQL uzantıları | 2+ |
| **[net](#net-şeması)** | HTTP istek yönetimi | 2 |
| **[supabase_functions](#supabase_functions-şeması)** | Edge fonksiyonları | 2 |
| **[vault](#vault-şeması)** | Gizli anahtar yönetimi | 2 |

---

### public Şeması

<a name="public-şeması"></a>

Ana uygulama tablolarını içeren şema. Tüm içerik, ayarlar ve yapılandırmalar burada saklanır.

**Tablolar:** `announcements`, `events`, `albums`, `photos`, `team_members`, `sponsors`, `hero_slides`, `quick_links`, `page_contents`, `faqs`, `page_access_control`, `global_settings`, `admin_users`, `site_settings`, `contact_info`, `footer_links`, `footer_settings`, `social_links`, `easter_egg_config`

```mermaid
erDiagram
    announcements {
        uuid id PK
        varchar title_tr
        varchar title_en
        varchar slug UK
        text content_tr
        text content_en
        text excerpt_tr
        text excerpt_en
        varchar category
        text image_url
        boolean is_published
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
        uuid author_id FK
    }
    
    events {
        uuid id PK
        varchar title_tr
        varchar title_en
        varchar slug UK
        text description_tr
        text description_en
        varchar location
        timestamptz event_date
        timestamptz event_end_date
        text image_url
        text registration_link
        boolean is_published
        boolean is_popup
        timestamptz created_at
        timestamptz updated_at
        uuid author_id FK
    }
    
    albums {
        uuid id PK
        varchar title_tr
        varchar title_en
        varchar slug UK
        text description_tr
        text description_en
        text cover_image_url
        timestamptz created_at
    }
    
    photos {
        uuid id PK
        uuid album_id FK
        text url
        text caption_tr
        text caption_en
        int4 sort_order
        timestamptz created_at
    }
    
    team_members {
        uuid id PK
        varchar name
        varchar role_tr
        varchar role_en
        text image_url
        text social_linkedin
        text social_instagram
        int4 sort_order
        timestamptz created_at
    }
    
    sponsors {
        uuid id PK
        varchar name
        text logo_url
        text website_url
        int4 order_index
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    
    hero_slides {
        uuid id PK
        varchar title_tr
        varchar title_en
        varchar subtitle_tr
        varchar subtitle_en
        text image_url
        varchar cta_text_tr
        varchar cta_text_en
        text cta_link
        int4 order_index
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    
    faqs {
        uuid id PK
        text question_tr
        text question_en
        text answer_tr
        text answer_en
        int4 sort_order
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    
    page_contents {
        uuid id PK
        varchar page_slug UK
        varchar title_tr
        varchar title_en
        text content_tr
        text content_en
        boolean is_published
        varchar meta_description_en
        varchar meta_description_tr
        varchar page_slug
        boolean show_on_contact_page
        timestamptz created_at
        timestamptz updated_at
    }
    
    quick_links {
        uuid id PK
        varchar title_tr
        varchar title_en
        varchar icon
        text link
        int4 order_index
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    
    page_access_control {
        uuid id PK
        varchar page_path UK
        varchar page_name_tr
        varchar page_name_en
        boolean is_accessible
        timestamptz created_at
        timestamptz updated_at
    }
    
    global_settings {
        uuid id PK
        varchar setting_key UK
        boolean setting_value
        timestamptz updated_at
    }
    
    admin_users {
        uuid user_id PK,FK
        timestamptz created_at
    }
    
    site_settings {
        varchar key PK
        jsonb value
        timestamptz updated_at
    }
    
    contact_info {
        uuid id PK
        varchar type
        text value_tr
        text value_en
        varchar icon
        boolean is_primary
        boolean is_active
        int4 order_index
        timestamptz created_at
        timestamptz updated_at
    }
    
    social_links {
        uuid id PK
        varchar platform
        text url
        varchar icon
        int4 order_index
        boolean is_active
        boolean show_on_contact_page
        timestamptz created_at
        timestamptz updated_at
    }
    
    footer_links {
        uuid id PK
        varchar section
        varchar title_tr
        varchar title_en
        text url
        int4 order_index
        boolean is_active
        boolean show_on_contact_page
        timestamptz created_at
        timestamptz updated_at
    }
    
    footer_settings {
        uuid id PK
        text logo_url
        text description_tr
        text description_en
        varchar copyright_text_tr
        varchar copyright_text_en
        boolean show_social_links
        boolean show_contact_info
        boolean show_recent_news
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    
    easter_egg_config {
        int4 id PK
        varchar key UK
        text value
        timestamptz created_at
    }

    albums ||--o{ photos : "contains"
    admin_users }o--|| auth_users : "references"
```

#### public Şeması İlişkileri

| Tablo | İlişki | Hedef Tablo | Açıklama |
|-------|--------|-------------|----------|
| `photos` | N:1 | `albums` | Her fotoğraf bir albüme aittir |
| `announcements` | N:1 | `auth.users` | Duyuruların yazarı (author_id) |
| `events` | N:1 | `auth.users` | Etkinliklerin yazarı (author_id) |
| `admin_users` | 1:1 | `auth.users` | Admin yetkilendirme |

---

### auth Şeması

<a name="auth-şeması"></a>

Supabase Auth sistemi tarafından kullanılan kimlik doğrulama ve yetkilendirme tabloları.

**Tablolar:** `users`, `sessions`, `refresh_tokens`, `instances`, `audit_log_entries`, `schema_migrations`, `flow_state`, `sso_providers`, `sso_domains`, `saml_providers`, `saml_relay_states`, `identities`, `mfa_factors`, `mfa_challenges`, `mfa_amr_claims`, `one_time_tokens`, `webauthn_credentials`, `webauthn_challenges`, `oauth_clients`, `oauth_authorizations`, `oauth_consents`, `oauth_client_states`

```mermaid
erDiagram
    users {
        uuid id PK
        varchar aud
        varchar role
        varchar email UK
        varchar encrypted_password
        timestamptz email_confirmed_at
        timestamptz invited_at
        varchar confirmation_token
        timestamptz confirmation_sent_at
        varchar recovery_token
        timestamptz recovery_sent_at
        varchar email_change_token_new
        varchar email_change
        timestamptz email_change_sent_at
        timestamptz new_email
        varchar phone
        timestamptz phone_confirmed_at
        varchar phone_change
        varchar phone_change_token
        timestamptz phone_change_sent_at
        timestamptz confirmed_at
        timestamptz email_change_confirm_status
        timestamptz banned_until
        varchar reauthentication_token
        timestamptz reauthentication_sent_at
        boolean is_sso_user
        timestamptz deleted_at
        boolean is_anonymous
        timestamptz created_at
        timestamptz updated_at
        varchar instance_id FK
    }
    
    sessions {
        uuid id PK
        uuid user_id FK
        timestamp created_at
        timestamp updated_at
        varchar factor_id
        varchar aal
        timestamptz not_after
        uuid refreshed_at
        uuid user_agent
        inet ip
        varchar tag
    }
    
    refresh_tokens {
        bigint id PK
        varchar token UK
        uuid user_id FK
        uuid session_id FK
        boolean revoked
        timestamptz created_at
        timestamptz updated_at
        varchar parent
        uuid instance_id
    }
    
    instances {
        uuid id PK
        uuid uuid UK
        varchar raw_base_config
        timestamptz created_at
        timestamptz updated_at
    }
    
    audit_log_entries {
        uuid id PK
        timestamptz created_at
        uuid instance_id
        varchar ip_address
        jsonb payload
    }
    
    schema_migrations {
        varchar version PK
    }
    
    flow_state {
        uuid id PK
        varchar user_id
        varchar auth_code
        timestamptz auth_code_issued_at
        varchar code_challenge
        varchar code_challenge_method
        varchar provider_type
        varchar provider_access_token
        varchar provider_refresh_token
        timestamptz created_at
        timestamptz updated_at
        varchar authentication_method
    }
    
    sso_providers {
        uuid id PK
        timestamptz created_at
        timestamptz updated_at
        varchar resource_id
        uuid sso_provider_id FK
    }
    
    sso_domains {
        uuid id PK
        timestamptz created_at
        timestamptz updated_at
        varchar domain
        uuid sso_provider_id FK
    }
    
    saml_providers {
        uuid id PK
        uuid sso_provider_id FK
        timestamptz created_at
        timestamptz updated_at
        varchar entity_id
        varchar metadata_url
        varchar metadata_xml
        varchar name_id_format
    }
    
    saml_relay_states {
        uuid id PK
        timestamptz created_at
        timestamptz updated_at
        uuid flow_state_id FK
        uuid sso_provider_id FK
        varchar request_id
        varchar for_email
        varchar redirect_to
    }
    
    auth_identities {
        uuid id PK
        uuid user_id FK
        timestamptz created_at
        timestamptz updated_at
        varchar provider
        varchar id
        jsonb identity_data
        timestamptz last_sign_in_at
        varchar provider_id
    }
    
    mfa_factors {
        uuid id PK
        timestamptz created_at
        timestamptz updated_at
        varchar status
        varchar friendly_name
        varchar factor_type
        uuid user_id FK
        varchar secret
        varchar phone
        jsonb web_authn_credential
        varchar web_authn_aaguid
        varchar web_authn_credential_id
    }
    
    mfa_challenges {
        uuid id PK
        timestamptz created_at
        timestamptz verified_at
        uuid factor_id FK
        varchar ip_address
        text otp_code
        varchar web_authn_session_data
    }
    
    mfa_amr_claims {
        uuid id PK
        timestamptz created_at
        timestamptz updated_at
        varchar session_id
        varchar authentication_method
        varchar provider_id
    }
    
    one_time_tokens {
        uuid id PK
        timestamptz created_at
        timestamptz updated_at
        uuid user_id FK
        varchar relates_to
        varchar token_hash UK
        varchar token_type
    }
    
    webauthn_credentials {
        uuid id PK
        uuid user_id FK
        timestamptz created_at
        timestamptz updated_at
        varchar friendly_name
        varchar credential_id
        varchar public_key
        bigint sign_count
        boolean is_discoverable_credential
    }
    
    webauthn_challenges {
        uuid id PK
        uuid user_id FK
        varchar challenge_type
        timestamptz created_at
        timestamptz expires_at
        jsonb session_data
    }
    
    oauth_clients {
        uuid id PK
        varchar client_id UK
        timestamptz created_at
        timestamptz updated_at
        boolean deleted
        varchar client_name
        varchar client_secret_hash
        varchar client_type
        varchar allowed_redirect_uris
        varchar redirect_uris
        varchar grant_types
        varchar response_types
        varchar scope
        varchar logo_uri
        varchar client_uri
        varchar policy_uri
        varchar tos_uri
        varchar registration_access_token
        varchar registration_client_uri
        varchar token_endpoint_auth_method
        varchar jwks_uri
        jsonb jwks
        jsonb software_statement
        varchar software_id
        varchar software_version
        varchar request_object_encryption_alg
        varchar request_object_encryption_enc
        varchar request_object_signing_alg
        varchar userinfo_signed_response_alg
        varchar userinfo_encrypted_response_alg
        varchar userinfo_encrypted_response_enc
        varchar id_token_signed_response_alg
        varchar id_token_encrypted_response_alg
        varchar id_token_encrypted_response_enc
        varchar token_endpoint_auth_signing_alg
        boolean require_auth_time
        int4 default_max_age
        varchar default_acr_values
        varchar initiate_login_uri
        boolean require_pushed_authorization_requests
    }
    
    oauth_authorizations {
        uuid id PK
        varchar authorization_code UK
        uuid user_id FK
        varchar client_id FK
        timestamptz created_at
        timestamptz expires_at
        varchar code_challenge
        varchar code_challenge_method
        varchar redirect_uri
        varchar response_type
        varchar state
        varchar scope
        varchar approved_at
        timestamptz revoked_at
    }
    
    oauth_consents {
        uuid id PK
        uuid user_id FK
        uuid client_id FK
        varchar scopes
        timestamptz created_at
        timestamptz updated_at
    }
    
    oauth_client_states {
        uuid id PK
        uuid user_id FK
        varchar provider_type
        timestamptz created_at
    }

    users ||--o{ sessions : "has"
    users ||--o{ refresh_tokens : "has"
    users ||--o{ auth_identities : "has"
    users ||--o{ mfa_factors : "has"
    users ||--o{ webauthn_credentials : "has"
    users ||--o{ one_time_tokens : "has"
    sessions ||--o{ refresh_tokens : "contains"
    sso_providers ||--o{ sso_domains : "has"
    sso_providers ||--o{ saml_providers : "has"
    oauth_clients ||--o{ oauth_authorizations : "receives"
    users ||--o{ oauth_authorizations : "grants"
    users ||--o{ oauth_consents : "gives"
    mfa_factors ||--o{ mfa_challenges : "receives"
```

#### auth Şeması Ana Tabloları

| Tablo | Açıklama |
|-------|----------|
| `users` | Kullanıcı hesapları ve kimlik bilgileri |
| `sessions` | Aktif oturumlar |
| `refresh_tokens` | Token yenileme |
| `mfa_factors` | Çok faktörlü kimlik doğrulama ayarları |
| `identities` | Sosyal kimlikler (OAuth) |
| `sso_providers` | SSO sağlayıcıları |

---

### storage Şeması

<a name="storage-şeması"></a>

Dosya depolama ve bucket yönetimi için kullanılan tablolar.

**Tablolar:** `buckets`, `objects`, `s3_multipart_uploads`, `s3_multipart_uploads_parts`, `buckets_vectors`, `vector_indexes`, `buckets_analytics`, `migrations`

```mermaid
erDiagram
    buckets {
        text id PK
        text name UK
        uuid owner
        timestamptz created_at
        timestamptz updated_at
        boolean public
        text file_size_limit
        _text allowed_mime_types
        text owner_id
        boolean avif_autodetection
    }
    
    objects {
        uuid id PK
        text bucket_id FK
        text name
        uuid owner
        timestamptz created_at
        timestamptz updated_at
        timestamptz last_accessed_at
        jsonb metadata
        text path_tokens
        jsonb user_metadata
        text version
        text owner_id
    }
    
    s3_multipart_uploads {
        text id PK
        text in_progress_size
        text upload_signature
        text bucket_id FK
        text key
        timestamptz created_at
        jsonb metadata
        jsonb user_metadata
        text version
        text owner_id
    }
    
    s3_multipart_uploads_parts {
        uuid id PK
        text bucket_id FK
        text upload_id FK
        int4 size
        int4 part_number
        text key
        timestamptz created_at
        text etag
        text owner_id
        text version
    }
    
    buckets_vectors {
        text id PK
        timestamptz created_at
        timestamptz updated_at
        storage.buckettype type
    }
    
    vector_indexes {
        text id PK
        text bucket_id FK
        timestamptz created_at
        timestamptz updated_at
        text data_type
        int4 dimension
        text distance_metric
        jsonb metadata_configuration
        text name
    }
    
    buckets_analytics {
        uuid id PK
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        text format
        text name
        storage.buckettype type
    }
    
    migrations {
        int4 id PK
        timestamp executed_at
        varchar hash
        varchar name
    }

    buckets ||--o{ objects : "contains"
    buckets ||--o{ s3_multipart_uploads : "has"
    s3_multipart_uploads ||--o{ s3_multipart_uploads_parts : "contains"
    buckets ||--o{ buckets_vectors : "extends"
    buckets ||--o{ vector_indexes : "indexed"
    buckets ||--o{ buckets_analytics : "tracked"
```

---

### realtime Şeması

<a name="realtime-şeması"></a>

Gerçek zamanlı mesajlaşma ve abonelikler için kullanılan tablolar.

**Tablolar:** `messages`, `subscription`, `schema_migrations`

```mermaid
erDiagram
    messages {
        uuid id PK
        timestamptz inserted_at
        timestamptz updated_at
        text topic
        text event
        jsonb payload
        boolean private
        text extension
    }
    
    subscription {
        bigint id PK
        uuid subscription_id
        timestamptz created_at
        text entity
        regrole claims_role
        jsonb claims
        _text filters
        realtime.user_defined_filter filters
        text action_filter
    }
    
    schema_migrations {
        int8 version PK
        timestamp inserted_at
    }
```

---

### extensions Şeması

<a name="extensions-şeması"></a>

PostgreSQL performans uzantıları.

**Tablolar:** `pg_stat_statements`, `pg_stat_statements_info`

```mermaid
erDiagram
    pg_stat_statements_info {
        int8 dealloc
        timestamptz stats_reset
    }
    
    pg_stat_statements {
        int8 userid
        oid dbid
        int8 toplevel
        int8 queryid
        text query
        int8 plans
        float8 total_plan_time
        float8 min_plan_time
        float8 max_plan_time
        float8 mean_plan_time
        float8 stddev_plan_time
        int8 calls
        float8 total_exec_time
        float8 min_exec_time
        float8 max_exec_time
        float8 mean_exec_time
        float8 stddev_exec_time
        int8 rows
        int8 shared_blks_hit
        int8 shared_blks_read
        int8 shared_blks_dirtied
        int8 shared_blks_written
        int8 local_blks_hit
        int8 local_blks_read
        int8 local_blks_dirtied
        int8 local_blks_written
        int8 temp_blks_read
        int8 temp_blks_written
        float8 shared_blk_read_time
        float8 shared_blk_write_time
        float8 local_blk_read_time
        float8 local_blk_write_time
        float8 temp_blk_read_time
        float8 temp_blk_write_time
        int8 wal_records
        int8 wal_fpi
        numeric wal_bytes
        int8 jit_functions
        float8 jit_generation_time
        int8 jit_inlining_count
        float8 jit_inlining_time
        int8 jit_optimization_count
        float8 jit_optimization_time
        int8 jit_emission_count
        float8 jit_emission_time
        int8 jit_deform_count
        float8 jit_deform_time
        timestamptz stats_since
        timestamptz minmax_stats_since
    }
```

---

### net Şeması

<a name="net-şeması"></a>

HTTP istek yönetimi için kullanılan tablolar.

**Tablolar:** `http_request_queue`, `http_response`

```mermaid
erDiagram
    http_request_queue {
        bigint id PK
        text method
        text url
        jsonb headers
        bytea body
        int4 timeout_milliseconds
    }
    
    http_response {
        int8 id PK
        int4 status_code
        text content_type
        jsonb headers
        text content
        boolean timed_out
        text error_msg
        timestamptz created
    }
```

---

### supabase_functions Şeması

<a name="supabase_functions-şeması"></a>

Edge fonksiyonları için hooks ve migrasyonlar.

**Tablolar:** `migrations`, `hooks`

```mermaid
erDiagram
    hooks {
        bigint id PK
        timestamptz created_at
        varchar hook_name
        int4 hook_table_id
        int8 request_id
    }
    
    migrations {
        text version PK
        timestamptz inserted_at
    }
```

---

### vault Şeması

<a name="vault-şeması"></a>

Gizli anahtar yönetimi için kullanılan tablolar.

**Tablolar:** `secrets`, `decrypted_secrets`

```mermaid
erDiagram
    secrets {
        uuid id PK
        uuid key_id
        text name
        text description
        bytea nonce
        text secret
        timestamptz created_at
        timestamptz updated_at
    }
    
    decrypted_secrets {
        uuid id
        uuid key_id
        text name
        text description
        bytea nonce
        text secret
        text decrypted_secret
        timestamptz created_at
        timestamptz updated_at
    }
```

---

## 📊 Veritabanı Şeması (Detaylı)

Bu bölümde public şeması altındaki tüm tabloların detaylı yapısı, kolon tipleri ve kısıtlamaları açıklanmaktadır.

### 📑 Tablo İndeksi

Hızlı erişim için tablolar:

| # | Tablo | Açıklama |
|---|-------|----------|
| 1 | [announcements](#1-announcements-duyurular) | Duyurular ve haberler |
| 2 | [events](#2-events-etkinlikler) | Etkinlik takvimi |
| 3 | [albums](#3-albums-galeri-albümleri) | Fotoğraf albümleri |
| 4 | [photos](#4-photos-fotoğraflar) | Albüm fotoğrafları |
| 5 | [team_members](#5-team_members-yönetim-kurulu) | Yönetim kurulu üyeleri |
| 6 | [sponsors](#6-sponsors-sponsorlar) | Sponsor ve iş birlikleri |
| 7 | [hero_slides](#7-hero_slides-anasayfa-slider) | Anasayfa slider görselleri |
| 8 | [quick_links](#8-quick_links-hızlı-erişim) | Hızlı erişim linkleri |
| 9 | [page_contents](#9-page_contents-sayfa-içerikleri) | Dinamik sayfa içerikleri |
| 10 | [faqs](#10-faqs-sıkça-sorulan-sorular) | SSS (FAQ) |
| 11 | [page_access_control](#11-page_access_control-sayfa-erişim-kontrolü) | Sayfa erişim kontrolü |
| 12 | [global_settings](#12-global_settings-genel-ayarlar) | Boolean tip genel ayarlar |
| 13 | [admin_users](#13-admin_users-admin-kullanıcıları) | Admin kullanıcıları |
| 14 | [contact_info](#14-contact_info-i̇letişim-bilgileri) | İletişim bilgileri |
| 15 | [footer_links](#15-footer_links-footer-linkleri) | Footer linkleri |
| 16 | [footer_settings](#16-footer_settings-footer-ayarları) | Footer ayarları |
| 17 | [social_links](#17-social_links-sosyal-medya) | Sosyal medya linkleri |
| 18 | [site_settings](#18-site_settings-site-ayarları) | JSONB site ayarları |
| 19 | [easter_egg_config](#19-easter_egg_config-gizli-ayarlar) | Gizli Easter Egg ayarları |

---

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

#### 12. global_settings (Genel Ayarlar - Boolean)
```typescript
{
  id: UUID (PK)
  setting_key: string (unique)  // Ayar adı (örn: 'maintenance_mode')
  setting_value: boolean         // Boolean değer
  updated_at: timestamp
}
```
> **Not:** Bu tablo boolean tipindeki genel ayarları içerir. Örneğin `maintenance_mode` (bakım modu) gibi açık/kapalı ayarlar burada saklanır.

#### 13. admin_users (Admin Kullanıcıları)
```typescript
{
  user_id: UUID (PK, FK)       // auth.users.id'ye referans
  created_at: timestamp
}
```
> **Not:** Admin yetkilendirme `auth.users` tablosu üzerinden yönetilir. `admin_users` tablosuna bir kullanıcı ID'si eklenerek admin yetkisi verilir.

#### 14. contact_info (İletişim Bilgileri)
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

#### 15. footer_links (Footer Linkleri)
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

#### 16. footer_settings (Footer Ayarları)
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

#### 18. site_settings (Site Ayarları - JSONB)
```typescript
{
  key: string (PK)            // 'stats', 'social_links', 'contact_info', etc.
  value: jsonb                // JSON veri
  updated_at: timestamp
}
```
> **Not:** Bu tablo JSONB formatında karmaşık site ayarlarını saklar. İstatistikler, sosyal medya linkleri grupları gibi yapılandırılmış veriler burada tutulur.

#### 19. easter_egg_config (Gizli Easter Egg Ayarları)
```typescript
{
  id: serial4 (PK)            // Otomatik artan ID
  key: string (unique)        // Anahtar adı
  value: text                 // Base64 encoded değer
  created_at: timestamp
}
```
> **Not:** Bu tablo uygulamanın gizli Easter Egg özelliği için yapılandırma saklar. Şifrelenmiş içerikler ve tetikleyici ayarları burada tutulur.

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
