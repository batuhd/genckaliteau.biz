# Altınbaş Genç Kalite Kulübü Web Sitesi

> Altınbaş Üniversitesi Genç Kalite Kulübü resmi web sitesi

## 🚀 Demo

- **Canlı Site:** [https://altinbasgk.com](https://altinbasgk.com)
- **Admin Panel:** `/admin`

## ✨ Özellikler

- 🏠 Dinamik anasayfa (Hero slider, duyurular, etkinlikler, galeri)
- 📢 Duyuru ve etkinlik yönetimi
- 🖼️ Fotoğraf galerisi
- 👥 Ekip üyeleri tanıtımı
- 📝 Hakkımızda ve iletişim sayfaları
- 🌍 Çift dil desteği (TR/EN)
- 🔐 Admin paneli
- ⚡ Next.js 16 + React 19
- 🎨 Tailwind CSS v4

## 🛠 Teknolojiler

- **Framework:** Next.js 16.2.2 (App Router)
- **Runtime:** React 19.0.0
- **Language:** TypeScript 5.x
- **Styling:** Tailwind CSS 4.x
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **UI Components:** shadcn/ui
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Analytics:** Vercel Analytics

## 📦 Kurulum

```bash
# Repoyu klonlayın
git clone https://github.com/kullaniciadi/gkau.git
cd gkau

# Bağımlılıkları yükleyin
npm install

# Ortam değişkenlerini ayarlayın
cp .env.example .env.local
# .env.local dosyasını düzenleyin

# Geliştirme sunucusunu başlatın
npm run dev
```

## ⚙️ Ortam Değişkenleri

| Değişken                                    | Açıklama             | Zorunlu |
| ------------------------------------------- | -------------------- | ------- |
| `NEXT_PUBLIC_SUPABASE_URL`                  | Supabase proje URL   | ✅      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`             | Supabase anon key    | ✅      |
| `NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY` | Turnstile site key   | ✅      |
| `CLOUDFLARE_TURNSTILE_SECRET_KEY`           | Turnstile secret key | ✅      |

## 📁 Proje Yapısı

```
gkau/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── admin/        # Admin panel routes
│   │   ├── api/          # API routes
│   │   └── (pages)/      # Public pages
│   ├── components/       # React components
│   │   ├── ui/          # Reusable UI
│   │   ├── admin/       # Admin components
│   │   └── layout/      # Layout components
│   ├── lib/             # Utility functions
│   ├── context/         # React contexts
│   └── types/           # TypeScript types
├── public/              # Static assets
├── supabase/            # Database migrations
└── .github/             # GitHub workflows
```

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişiklikleri commit edin (`git commit -m 'feat: Add amazing feature'`)
4. Branch'e push yapın (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📝 Commit Formatı

- `feat:` Yeni özellik
- `fix:` Hata düzeltmesi
- `docs:` Dokümantasyon
- `style:` Kod formatı
- `refactor:` Refactoring
- `perf:` Performans
- `test:` Testler
- `chore:` Bakım

## 📄 Lisans

MIT License - [LICENSE](./LICENSE) dosyasına bakınız

## 👥 Ekip

- **Geliştirici:** Batuhan Dede
- **Tasarım:** Batuhan Dede
- **İletişim:** batuhdede@gmail.com

---

<p align="center">
  Made with ❤️ by Altınbaş Genç Kalite Kulübü
</p>
