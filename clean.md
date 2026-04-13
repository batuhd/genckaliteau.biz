# Kullanılmayan Kod Temizleme Prompt'u

---

## PROMPT BAŞLANGIÇ

Sen bir Next.js 16 + React 19 + Supabase + Tailwind CSS v4 projesinde çalışan bir geliştiricisin. Görevin projedeki **kullanılmayan (dead) kodu** tespit edip temizlemek.

**Tüm projeyi baştan sona tara.** Her dosyayı, her fonksiyonu, her import'u, her tip tanımını tek tek incele. Kullanılmayan her şeyi bul ve temizle.

**Proje Yapısı:**
- Framework: Next.js 16 (App Router), React 19
- Veritabanı: Supabase (PostgreSQL)
- Styling: Tailwind CSS v4
- Path alias: `@/` → `src/`

---

## BENİM TESPİT ETTİKLERİM

Aşağıdaki öğeleri ben zaten tespit ettim. Bunları kesinlikle temizle, sonra kendi taramanı yap:

### 1. Kullanılmayan Dosya — `src/components/admin/stepper/FormStepper.tsx`
303 satırlık bir bileşen, hiçbir yerde import edilmiyor. Dosyayı ve `stepper/` klasörünü sil.

### 2. Kullanılmayan Fonksiyonlar — `src/lib/utils.ts`
- `truncateText()` (satır 75-78) — 0 kullanım
- `formatDateShort()` (satır 43-52) — 0 kullanım  
- `slugify()` (satır 57-70) — 0 kullanım (admin sayfalar kendi local `generateSlug` fonksiyonlarını kullanıyor)

Sadece `cn()`, `sanitizeUrl()` ve `formatDate()` kalsın.

### 3. Kullanılmayan Fonksiyonlar — `src/lib/rate-limit.ts`
- `resetRateLimit()` (satır 68-74) — 0 kullanım
- `getRemainingAttempts()` (satır 79-92) — 0 kullanım

Sadece `checkRateLimit()` kalsın.

### 4. Kullanılmayan Tipler — `src/config/translations.ts`
- `TranslationDictionary` (satır 215) — 0 kullanım
- `TranslationKeys` (satır 216) — 0 kullanım

### 5. Debug console.log'lar — `src/app/admin/(authenticated)/layout.tsx`
- Satır 18: `console.log('Admin auth error:', error.message);`
- Satır 23: `console.log('No user found, redirecting to login');`
- Satır 27: `console.log('Admin authenticated:', user.email);`

### 6. Kullanılmayan Dosya — `public/images/logo.jpg` (2.3MB)
Projede sadece `logo.png` referans ediliyor. `logo.jpg` hiçbir yerde kullanılmıyor.

### 7. Tip Tekrarları — Admin sayfaları kendi local interface'lerini tanımlamış ama `src/types/index.ts`'te aynı tipler zaten var:
- `galeri/page.tsx` → local `Album` interface (merkezi `Album` tipi var)
- `ekip/page.tsx` → local `TeamMember` interface (merkezi `TeamMember` tipi var)
- `anasayfa/slider/page.tsx` → local `HeroSlide` interface (merkezi `HeroSlide` tipi var)
- `sponsorlar/page.tsx` → local `Sponsor` interface (merkezi `Sponsor` tipi var)

Local tanımları kaldır, `import type { ... } from '@/types'` kullan.

### 8. `select('*')` Kullanımları
Aşağıdaki dosyalarda `select('*')` var — sadece gerekli alanları seçecek şekilde düzelt:
- `galeri/page.tsx` — 3 adet
- `ekip/page.tsx` — 1 adet
- `anasayfa/slider/page.tsx` — 1 adet
- `sponsorlar/page.tsx` — 1 adet
- `icerikler/footer/page.tsx` — 3 adet
- `icerikler/iletisim/page.tsx` — 2 adet
- `sss/page.tsx` — 1 adet
- `duyurular/page.tsx` — 1 adet
- `etkinlikler/page.tsx` — 1 adet

### 9. `useRouter` İmport Kontrolü
Bazı sayfalarda `const router = useRouter()` tanımlı ama `router` hiç kullanılmıyor olabilir. Özellikle şu dosyaları kontrol et:
- `galeri/page.tsx`
- `ekip/page.tsx`
- `sponsorlar/page.tsx`

---

## SENİN GÖREVİN

Yukarıdaki tespitlerimi temizledikten sonra, **tüm projeyi kendin de baştan sona tara**. Ben her şeyi yakalayamamış olabilirim. Şunları ara:

### A. Kullanılmayan Import'lar
Her `.tsx` ve `.ts` dosyasını aç, import edilen her modülün dosyada gerçekten kullanılıp kullanılmadığını kontrol et.

### B. Kullanılmayan Export'lar
Her `export` edilmiş fonksiyon, tip, interface ve değişkenin projede başka bir dosyadan import edilip edilmediğini kontrol et. Export edilip hiçbir yerde import edilmeyenler dead code'dur.

### C. Kullanılmayan Değişkenler ve State'ler
Her dosyada tanımlanan `const`, `let`, `useState` değişkenlerinin dosya içinde gerçekten kullanılıp kullanılmadığını kontrol et.

### D. console.log / console.warn Temizliği
Tüm dosyalardaki `console.log` ve `console.warn` satırlarını kaldır. `console.error` olanları koru — bunlar error handling için gerekli.

### E. Yorum Temizliği
- 3+ satırlık commented-out kod bloklarını sil (eski kod yedekleri)
- Artık geçersiz TODO/FIXME yorumlarını sil
- Boş yorumları (`//`) sil

### F. Kullanılmayan CSS
`src/app/globals.css`'teki kullanılmayan class/selector'ları tespit et.

### G. Gereksiz Dosyalar
Proje root'unda veya dizinlerde framework tarafından kullanılmayan, gereksiz dosyalar var mı kontrol et.

---

## KRİTİK KURALLAR

1. **İşlevselliği bozma** — Silmeden önce `grep -r "isim" src/` ile gerçekten kullanılmadığını doğrula.
2. **Next.js özel dosyaları silme** — `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `sitemap.ts`, `robots.ts` framework tarafından otomatik kullanılır.
3. **Side effect import'ları silme** — `import './globals.css'` gibi stil import'ları referans edilmese bile gereklidir.
4. **Dynamic import'ları kontrol et** — `import()` veya `next/dynamic` ile yüklenen bileşenler normal grep'te görünmeyebilir.
5. **Environment variable'lara dokunma.**
6. **Veritabanı şemasını değiştirme.**
7. **Type-only import'larda `import type` kullan.**
8. **Mevcut JSDoc yorumlarını koru.**

---

## ÇALIŞMA PROSEDÜRÜ

1. **Önce benim tespitlerimi temizle** (yukarıdaki 9 madde)
2. **Sonra tüm projeyi kendin tara** — her dosyayı aç, incele
3. **Bulduklarını raporla** — dosya, satır, ne sileceksin, neden
4. **Temizle**
5. **`npm run build`** ile projenin hata vermediğini doğrula
6. **`npm run lint`** ile kalan sorunları kontrol et

---

## PROJE DOSYA HARİTASI

```
src/
├── app/
│   ├── (public)/                   # Public sayfalar
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Ana sayfa (22KB)
│   │   ├── duyurular/              # Liste + [slug] detay
│   │   ├── etkinlikler/            # Liste + [slug] detay
│   │   ├── galeri/                 # Liste + [slug] detay
│   │   ├── hakkimizda/
│   │   ├── iletisim/
│   │   ├── sss/
│   │   └── erisim-engellendi/
│   ├── admin/
│   │   ├── giris/
│   │   └── (authenticated)/
│   │       ├── layout.tsx + layout-client.tsx
│   │       ├── page.tsx            # Dashboard
│   │       ├── duyurular/          # yeni, [id], liste
│   │       ├── etkinlikler/        # yeni, [id], liste
│   │       ├── galeri/
│   │       ├── ekip/
│   │       ├── sponsorlar/
│   │       ├── sss/
│   │       ├── anasayfa/           # slider, hizli-erisim
│   │       ├── icerikler/          # [slug], footer, iletisim
│   │       └── ayarlar/
│   ├── api/turnstile/
│   ├── globals.css
│   ├── layout.tsx, loading.tsx, error.tsx, not-found.tsx
│   ├── robots.ts, sitemap.ts
├── components/
│   ├── ui/                         # Button, Card, Input, Badge, Skeleton
│   ├── admin/                      # AdminSidebar, MarkdownEditor, stepper/
│   ├── home/                       # EventPopup, HeroSlider, QuickLinks, SponsorsCarousel
│   ├── layout/                     # Header, Footer, MobileMenu
│   ├── shared/                     # LanguageSwitcher, MarkdownRenderer
│   ├── motion/                     # FadeIn
│   ├── contact/                    # ContactForm
│   └── maintenance/                # MaintenanceBanner
├── lib/
│   ├── supabase/                   # client.ts, server.ts
│   ├── utils.ts
│   ├── error-messages.ts
│   ├── rate-limit.ts
│   └── page-access.ts
├── context/language-context.tsx
├── config/translations.ts
├── types/index.ts
└── middleware.ts
```

## PROMPT BİTİŞ

> **Not:** Bu promptu AGENTS.md kurallarıyla birlikte gönder.
