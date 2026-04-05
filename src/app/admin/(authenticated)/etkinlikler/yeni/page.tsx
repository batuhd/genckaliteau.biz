'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { ArrowLeft, Save, Image as ImageIcon, Globe, MapPin, Calendar, Clock, Eye, Sparkles, ExternalLink, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { MarkdownEditor } from '@/components/admin/MarkdownEditor';
import { getFriendlyErrorMessage } from '@/lib/error-messages';

export default function NewEventPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [lang, setLang] = useState<'tr' | 'en'>('tr');
  const [showPopupConfirm, setShowPopupConfirm] = useState(false);
  const [existingPopup, setExistingPopup] = useState<{ id: string; title_tr: string } | null>(null);
  const [formData, setFormData] = useState({
    title_tr: '',
    title_en: '',
    slug: '',
    description_tr: '',
    description_en: '',
    location: '',
    event_date: '',
    event_time: '',
    event_end_date: '',
    image_url: '',
    registration_link: '',
    is_published: false,
    is_popup: false,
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

  const checkExistingPopup = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('id, title_tr')
        .eq('is_popup', true)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      
      return data;
    } catch (error) {
      console.error('Popup kontrol hatası:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Eğer popup olarak işaretlendiyse mevcut popup'ı kontrol et
    if (formData.is_popup) {
      const existing = await checkExistingPopup();
      if (existing) {
        setExistingPopup(existing);
        setShowPopupConfirm(true);
        return;
      }
    }
    
    await saveEvent();
  };

  const saveEvent = async (replacePopup: boolean = false) => {
    setIsLoading(true);

    try {
      // Eğer popup değiştirilecekse önce eskisini kaldır
      if (replacePopup && existingPopup) {
        const { error: updateError } = await supabase
          .from('events')
          .update({ is_popup: false })
          .eq('id', existingPopup.id);
        
        if (updateError) throw updateError;
      }

      // Combine date and time
      let eventDateTime = formData.event_date;
      if (formData.event_date && formData.event_time) {
        eventDateTime = new Date(`${formData.event_date}T${formData.event_time}`).toISOString();
      } else if (formData.event_date) {
        eventDateTime = new Date(formData.event_date).toISOString();
      }

      const { error } = await supabase.from('events').insert({
        title_tr: formData.title_tr,
        title_en: formData.title_en,
        slug: formData.slug,
        description_tr: formData.description_tr,
        description_en: formData.description_en,
        location: formData.location,
        event_date: eventDateTime,
        event_end_date: formData.event_end_date ? new Date(formData.event_end_date).toISOString() : null,
        image_url: formData.image_url,
        registration_link: formData.registration_link || null,
        is_published: formData.is_published,
        is_popup: formData.is_popup,
      });

      if (error) throw error;

      toast.success('Etkinlik başarıyla oluşturuldu');
      router.push('/admin/etkinlikler');
      router.refresh();
    } catch (error: any) {
      const message = getFriendlyErrorMessage(error, 'save');
      toast.error(message);
      console.error('Etkinlik kaydetme hatası:', error);
    } finally {
      setIsLoading(false);
      setShowPopupConfirm(false);
      setExistingPopup(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/admin/etkinlikler">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Geri
            </Button>
          </Link>
          <div>
            <h1 className="font-heading font-bold text-2xl text-[#1B2A4A]">Yeni Etkinlik</h1>
            <p className="text-gray-500 text-sm mt-1">Yeni bir etkinlik oluşturun</p>
          </div>
        </div>
        
        <Button 
          type="submit" 
          form="event-form"
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
          isLoading={isLoading}
        >
          <Save className="w-4 h-4" />
          Kaydet
        </Button>
      </div>

      <form id="event-form" onSubmit={handleSubmit} className="space-y-6">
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
                    Etkinlik Adı {lang === 'en' && '(EN)'} <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={lang === 'tr' ? formData.title_tr : formData.title_en}
                    onChange={(e) => handleTitleChange(e.target.value, lang)}
                    placeholder={lang === 'tr' ? "Etkinlik adı girin" : "Enter event title"}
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
                      <span className="text-gray-400 text-sm">/etkinlikler/</span>
                      <Input
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        placeholder="ornek-etkinlik"
                        required
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Başlıktan otomatik oluşturulur, isterseniz düzenleyebilirsiniz
                    </p>
                  </div>
                )}

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Açıklama {lang === 'en' && '(EN)'}
                  </label>
                  <MarkdownEditor
                    value={lang === 'tr' ? formData.description_tr : formData.description_en}
                    onChange={(value) => setFormData({ ...formData, [`description_${lang}`]: value })}
                    placeholder={lang === 'tr' ? "Etkinlik açıklaması..." : "Event description..."}
                    height="250px"
                  />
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
                    <p className="text-xs text-gray-500">İşaretlerseniz etkinlik anında yayınlanır</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={formData.is_popup}
                    onChange={(e) => setFormData({ ...formData, is_popup: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300 text-[#E31837] focus:ring-[#E31837]"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-900 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Popup Olarak Göster
                    </span>
                    <p className="text-xs text-gray-500">Anasayfada popup olarak gösterilir</p>
                  </div>
                </label>
              </div>
            </Card>

            {/* Event Details */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Etkinlik Detayları
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tarih <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="date"
                    value={formData.event_date}
                    onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Saat
                  </label>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <Input
                      type="time"
                      value={formData.event_time}
                      onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bitiş Tarihi (Opsiyonel)
                  </label>
                  <Input
                    type="datetime-local"
                    value={formData.event_end_date}
                    onChange={(e) => setFormData({ ...formData, event_end_date: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Konum
                  </label>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <Input
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Altınbaş Üniversitesi"
                    />
                  </div>
                </div>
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

            {/* Registration Link */}
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                Başvuru Formu
              </h3>
              
              <div className="space-y-3">
                <Input
                  type="url"
                  value={formData.registration_link}
                  onChange={(e) => setFormData({ ...formData, registration_link: e.target.value })}
                  placeholder="https://forms.google.com/..."
                />
                
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800">
                    Etkinliğe katılım için başvuru formu linki (opsiyonel)
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-6 border-t">
          <Link href="/admin/etkinlikler">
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

      {/* Popup Değiştirme Onay Dialogu */}
      {showPopupConfirm && existingPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
                <h2 className="text-xl font-bold text-[#1B2A4A]">Popup Değişikliği</h2>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                Şu anda <strong>"{existingPopup.title_tr}"</strong> etkinliği popup olarak gösteriliyor.
              </p>
              <p className="text-gray-600">
                Bu etkinliği popup olarak ayarlarsanız, mevcut popup kaldırılacak ve bu etkinlik popup olarak gösterilecek.
              </p>
              <p className="text-sm text-gray-500 mt-4">
                Devam etmek istiyor musunuz?
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowPopupConfirm(false);
                  setExistingPopup(null);
                }}
              >
                İptal
              </Button>
              <Button 
                type="button"
                className="bg-[#E31837] hover:bg-[#C41230]"
                onClick={() => saveEvent(true)}
                isLoading={isLoading}
              >
                Evet, Değiştir
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
