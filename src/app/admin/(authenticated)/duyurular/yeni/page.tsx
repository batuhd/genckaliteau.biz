'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { ArrowLeft, Save, Image as ImageIcon, Globe, Calendar, Eye } from 'lucide-react';
import Link from 'next/link';
import { MarkdownEditor } from '@/components/admin/MarkdownEditor';
import { getFriendlyErrorMessage } from '@/lib/error-messages';
import { z } from 'zod';
import { sanitizeUrl } from '@/lib/utils';

// Zod validasyon şeması
const announcementSchema = z.object({
  title_tr: z.string().min(1, 'Başlık gereklidir').max(200, 'Başlık 200 karakterden uzun olamaz'),
  title_en: z.string().max(200, 'Başlık 200 karakterden uzun olamaz').optional().or(z.literal('')),
  slug: z.string().min(1, 'Slug gereklidir').regex(/^[a-z0-9-]+$/, 'Slug sadece küçük harf, rakam ve tire içerebilir'),
  content_tr: z.string().max(50000, 'İçerik 50000 karakterden uzun olamaz'),
  content_en: z.string().max(50000, 'İçerik 50000 karakterden uzun olamaz').optional().or(z.literal('')),
  excerpt_tr: z.string().max(500, 'Özet 500 karakterden uzun olamaz').optional().or(z.literal('')),
  excerpt_en: z.string().max(500, 'Özet 500 karakterden uzun olamaz').optional().or(z.literal('')),
  image_url: z.string().url('Geçerli bir URL giriniz').optional().or(z.literal(''))
    .refine((url) => !url || url.startsWith('http'), {
      message: 'Sadece HTTP/HTTPS URL kabul edilir',
    }),
  category: z.string().max(100, 'Kategori 100 karakterden uzun olamaz').optional().or(z.literal('')),
  is_published: z.boolean(),
});

export default function NewAnnouncementPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [lang, setLang] = useState<'tr' | 'en'>('tr');
  const [formData, setFormData] = useState({
    title_tr: '',
    title_en: '',
    slug: '',
    content_tr: '',
    content_en: '',
    excerpt_tr: '',
    excerpt_en: '',
    image_url: '',
    category: '',
    is_published: false,
  });

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleTitleChange = (value: string, langCode: 'tr' | 'en') => {
    setFormData((prev) => ({
      ...prev,
      [`title_${langCode}`]: value,
      ...(langCode === 'tr' && !prev.slug ? { slug: generateSlug(value) } : {}),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Zod validasyonu
      const result = announcementSchema.safeParse(formData);
      if (!result.success) {
        const errors = result.error.issues.map(err => err.message).join(', ');
        toast.error(`Validasyon hatası: ${errors}`);
        setIsLoading(false);
        return;
      }

      // URL sanitizasyonu
      const sanitizedData = {
        ...formData,
        image_url: formData.image_url ? sanitizeUrl(formData.image_url) || '' : '',
      };

      const { error } = await supabase.from('announcements').insert({
        ...sanitizedData,
        published_at: formData.is_published ? new Date().toISOString() : null,
      });

      if (error) throw error;

      toast.success('Duyuru başarıyla oluşturuldu');
      router.push('/admin/duyurular');
      router.refresh();
    } catch (error: any) {
      const message = getFriendlyErrorMessage(error, 'save');
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/admin/duyurular">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Geri
            </Button>
          </Link>
          <div>
            <h1 className="font-heading font-bold text-2xl text-[#1B2A4A]">Yeni Duyuru</h1>
            <p className="text-gray-500 text-sm mt-1">Yeni bir duyuru oluşturun</p>
          </div>
        </div>
        
        <Button 
          type="submit" 
          form="announcement-form"
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
          isLoading={isLoading}
        >
          <Save className="w-4 h-4" />
          Kaydet
        </Button>
      </div>

      <form id="announcement-form" onSubmit={handleSubmit} className="space-y-6">
        {/* Language Toggle */}
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setLang('tr')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              lang === 'tr'
                ? 'bg-white text-[#E31837] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            🇹🇷 Türkçe
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              lang === 'en'
                ? 'bg-white text-[#E31837] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            🇬🇧 English
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Başlık {lang === 'en' && '(EN)'} <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={lang === 'tr' ? formData.title_tr : formData.title_en}
                    onChange={(e) => handleTitleChange(e.target.value, lang)}
                    placeholder={lang === 'tr' ? "Duyuru başlığı girin" : "Enter announcement title"}
                    required
                    className="text-lg"
                  />
                </div>

                {/* Slug - Only show for TR */}
                {lang === 'tr' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL Slug
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-sm">/duyurular/</span>
                      <Input
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        placeholder="ornek-duyuru"
                        required
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Başlıktan otomatik oluşturulur, isterseniz düzenleyebilirsiniz
                    </p>
                  </div>
                )}

                {/* Content */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    İçerik {lang === 'en' && '(EN)'}
                  </label>
                  <MarkdownEditor
                    value={lang === 'tr' ? formData.content_tr : formData.content_en}
                    onChange={(value) => setFormData({ ...formData, [`content_${lang}`]: value })}
                    placeholder={lang === 'tr' ? "Duyuru içeriğini yazın..." : "Write announcement content..."}
                    height="300px"
                  />
                </div>

                {/* Excerpt */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Özet {lang === 'en' && '(EN)'}
                  </label>
                  <textarea
                    value={lang === 'tr' ? formData.excerpt_tr : formData.excerpt_en}
                    onChange={(e) => setFormData({ ...formData, [`excerpt_${lang}`]: e.target.value })}
                    placeholder={lang === 'tr' ? "Kısa özet (SEO için)" : "Short excerpt (for SEO)"}
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837] resize-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Boş bırakırsanız içeriğin ilk 150 karakteri kullanılır
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Publish Settings */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Yayın Ayarları
              </h3>
              
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300 text-[#E31837] focus:ring-[#E31837]"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-900">Hemen Yayınla</span>
                    <p className="text-xs text-gray-500">İşaretlerseniz duyuru anında yayınlanır</p>
                  </div>
                </label>

                {!formData.is_published && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800">
                      ✓ Duyuru taslak olarak kaydedilecek
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Cover Image */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                Kapak Fotoğrafı
              </h3>
              
              <div className="space-y-3">
                <Input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://i.ibb.co/xxxxx/image.jpg"
                />
                
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800 flex items-start gap-2">
                    <Globe className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>imgbb.co</strong>'ya yükleyip direkt linki yapıştırabilirsiniz
                    </span>
                  </p>
                </div>

                {formData.image_url && (
                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border">
                    <img
                      src={formData.image_url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            </Card>

            {/* Category */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Kategori
              </h3>
              
              <Input
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Genel"
              />
              <p className="text-xs text-gray-500 mt-2">
                Opsiyonel. Duyuruları gruplamak için kullanılır.
              </p>
            </Card>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-6 border-t">
          <Link href="/admin/duyurular">
            <Button type="button" variant="outline">
              İptal
            </Button>
          </Link>
          <Button 
            type="submit"
            className="bg-[#E31837] hover:bg-[#C41230] gap-2"
            isLoading={isLoading}
          >
            <Save className="w-4 h-4" />
            {formData.is_published ? 'Yayınla' : 'Taslak Olarak Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
