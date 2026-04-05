# GKAU - Yapılacaklar Listesi

## ✅ Tamamlandı

- [x] Sponsorlar / İş Birlikleri Bölümü

---

## 🚀 Yüksek Öncelik (Yapılacak)

### 1. Skeleton Loading States
Sayfa yüklenirken gösterilen gri placeholder'lar yerine, içerik yapısına uygun skeleton animasyonları. Şu an loading.tsx dosyaları çok basit (sadeke "...").

### 2. Her Sayfaya Özel Meta Description
Şu an sadece root layout'ta genel bir metadata var. Her sayfanın (duyurular, etkinlikler, galeri, hakkımızda, iletişim) kendine özel metadata export'u olmalı.

### 3. Sitemap.xml & Robots.txt
Next.js'in built-in sitemap.ts ve robots.ts dosyalarıyla otomatik sitemap oluşturma. Google'da daha iyi indexlenme için kritik.

---

## ⚡ Orta Öncelik (Düşünülebilir)

### 4. Geri Sayım / Canlı Etkinlik Sayacı
Etkinliklere ne kadar süre kaldığını gösteren geri sayım.

### 5. Structured Data (JSON-LD)
Etkinlikler için Event, Hakkımızda için Organization, Duyurular için Article schema markup'ı. Google arama sonuçlarında zengin snippet'lar çıkar.

### 6. Image Optimization — WebP / AVIF
Next/Image zaten optimize ediyor ancak Supabase'den gelen görsellerin boyutlarının kontrol edilmesi, admin panelinden yüklerken otomatik sıkıştırma yapılması.

### 7. Error Boundary & 500 Sayfası
error.tsx mevcut ama çok basit. Daha kullanıcı dostu, markalı bir hata sayfası tasarlanabilir. Aynı şekilde 404 sayfası da geliştirilebilir (şu an not-found.tsx var).

---

## 💭 Düşük Öncelik (İleride Düşünülebilir)

- İstatistikler Bölümüne Sayaç Animasyonu
- Admin Log / Aktivite Geçmişi
- Toplu İşlem (Bulk Actions)
- Taslak Otomatik Kaydetme
- PWA (Progressive Web App) Desteği
- Sosyal Medya Paylaşım Butonları

---

## 🗑️ İptal Edilenler

- ~~Etkinlik Kartlarına Görsel Eklenmesi~~ - Zaten mevcut
- ~~Galeri Lightbox~~ - Kullanıcı istemedi
