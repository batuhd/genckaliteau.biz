Sponsorlar / İş Birlikleri Bölümü

İş birliği yapılan kurumların logolarının yatay bir carousel'de döndüğü bir bölüm. Varsa sponsorlar da buraya eklenebilir.

---

Geri Sayım / Canlı Etkinlik Sayacı

etkinliklere ne kadar süre kaldı kaç gün kaldı geri sayım şeklinde göstersin

---

Skeleton Loading States

Sayfa yüklenirken gösterilen gri placeholder'lar yerine, içerik yapısına uygun skeleton animasyonları. Şu an loading.tsx dosyaları çok basit (sadece "...").

---

İstatistikler Bölümüne Sayaç Animasyonu

Anasayfadaki istatistikler bölümünde (50+ Üye, 20+ Etkinlik) sayıların 0'dan yukarı doğru count-up animasyonuyla saymasını sağlamak. Görsel olarak profesyonellik katar.

---

Galeri Lightbox

Galeri fotoğraflarına tıklandığında tam ekran lightbox açılması, fotoğraflar arasında sağa-sola kaydırma (swipe) desteği. Şu anda albüme giriliyor ama fotoğraf deneyimi geliştirilebilir.

---

Etkinlik Kartlarına Görsel Eklenmesi

Anasayfadaki "Yaklaşan Etkinlikler" kartlarında şu an sadece tarih + metin var. image_url zaten etkinlik tipinde mevcut, kartlara küçük bir thumbnail eklenebilir.

---

Her Sayfaya Özel Meta Description

Şu an sadece root layout'ta genel bir metadata var. Her sayfanın (duyurular, etkinlikler, galeri, hakkımızda, iletişim) kendine özel metadata export'u olmalı.

Sitemap.xml & Robots.txt

Next.js'in built-in sitemap.ts ve robots.ts dosyalarıyla otomatik sitemap oluşturma. Google'da daha iyi indexlenme için kritik.

---

Structured Data (JSON-LD)

Etkinlikler için Event, Hakkımızda için Organization, Duyurular için Article schema markup'ı. Google arama sonuçlarında zengin snippet'lar çıkar.

---

Image Optimization — WebP / AVIF

Next/Image zaten optimize ediyor ancak Supabase'den gelen görsellerin boyutlarının kontrol edilmesi, admin panelinden yüklerken otomatik sıkıştırma yapılması.

---

Admin Log / Aktivite Geçmişi

Kimin ne zaman ne eklediği/sildiği/güncellediği gibi işlemlerin loglandığı bir aktivite geçmişi sayfası. Çok kullanıcılı admin ortamlarında güvenlik açısından önemli.

---

Toplu İşlem (Bulk Actions)

Duyurular ve etkinlikler listesinde çoklu seçim yapıp toplu silme, toplu yayınlama/yayından kaldırma.

---

Taslak Otomatik Kaydetme

Duyuru veya etkinlik yazarken belirli aralıklarla otomatik kaydedilen taslak sistemi. İçerik kaybını önler.

---

PWA (Progressive Web App) Desteği

Site bir PWA olarak yapılandırılabilir — manifest.json, service worker, offline sayfa. Kullanıcılar telefona "ekle" yaparak uygulama gibi kullanabilir.

---

Error Boundary & 500 Sayfası

error.tsx mevcut ama çok basit. Daha kullanıcı dostu, markalı bir hata sayfası tasarlanabilir. Aynı şekilde 404 sayfası da geliştirilebilir (şu an not-found.tsx var).

---

Sosyal Medya Paylaşım Butonları

Duyuru ve etkinlik detay sayfalarında "Paylaş" butonları (WhatsApp, Twitter/X, LinkedIn, Kopyala). Organik erişimi artırır.

---
