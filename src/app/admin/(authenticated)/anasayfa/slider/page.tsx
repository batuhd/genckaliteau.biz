'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import {
  Plus,
  Trash2,
  Edit2,
  GripVertical,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { getFriendlyErrorMessage } from '@/lib/error-messages';

interface HeroSlide {
  id: string;
  title_tr: string;
  title_en: string;
  subtitle_tr: string;
  subtitle_en: string;
  image_url: string;
  cta_text_tr: string;
  cta_text_en: string;
  cta_link: string;
  order_index: number;
  is_active: boolean;
}

export default function HeroSliderAdminPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  // Fetch slides
  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const { data, error } = await supabase
        .from('hero_slides')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setSlides(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, 'load');
      toast.error(message);
      console.error('Slaytlar yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;

    try {
      const slideData = {
        title_tr: editingSlide.title_tr,
        title_en: editingSlide.title_en,
        subtitle_tr: editingSlide.subtitle_tr,
        subtitle_en: editingSlide.subtitle_en,
        image_url: editingSlide.image_url,
        cta_text_tr: editingSlide.cta_text_tr,
        cta_text_en: editingSlide.cta_text_en,
        cta_link: editingSlide.cta_link,
        is_active: editingSlide.is_active,
      };

      if (editingSlide.id) {
        // Update existing
        const { error } = await supabase
          .from('hero_slides')
          .update(slideData)
          .eq('id', editingSlide.id);

        if (error) throw error;
        toast.success('Slayt güncellendi');
      } else {
        // Create new
        const maxOrder = Math.max(...slides.map(s => s.order_index), -1);
        const { error } = await supabase
          .from('hero_slides')
          .insert({ ...slideData, order_index: maxOrder + 1 });

        if (error) throw error;
        toast.success('Yeni slayt eklendi');
      }

      setIsModalOpen(false);
      setEditingSlide(null);
      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, 'save');
      toast.error(message);
      console.error('Slayt kaydedilirken hata:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu slaytı silmek istediğinize emin misiniz?')) return;

    try {
      const { error } = await supabase
        .from('hero_slides')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Slayt silindi');
      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, 'delete');
      toast.error(message);
      console.error('Slayt silinirken hata:', error);
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    try {
      const { error } = await supabase
        .from('hero_slides')
        .update({ is_active: !slide.is_active })
        .eq('id', slide.id);

      if (error) throw error;
      toast.success(slide.is_active ? 'Slayt gizlendi' : 'Slayt aktif edildi');
      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, 'save');
      toast.error(message);
      console.error('Slayt durumu güncellenirken hata:', error);
    }
  };

  const handleMoveOrder = async (slide: HeroSlide, direction: 'up' | 'down') => {
    const currentIndex = slides.findIndex(s => s.id === slide.id);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === slides.length - 1)
    ) {
      return;
    }

    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const swapSlide = slides[swapIndex];

    try {
      // Update both slides
      await Promise.all([
        supabase.from('hero_slides').update({ order_index: swapSlide.order_index }).eq('id', slide.id),
        supabase.from('hero_slides').update({ order_index: slide.order_index }).eq('id', swapSlide.id),
      ]);

      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, 'save');
      toast.error(message);
      console.error('Slayt sıralaması güncellenirken hata:', error);
    }
  };

  const openNewModal = () => {
    setEditingSlide({
      id: '',
      title_tr: '',
      title_en: '',
      subtitle_tr: '',
      subtitle_en: '',
      image_url: '',
      cta_text_tr: 'Keşfet',
      cta_text_en: 'Explore',
      cta_link: '/hakkimizda',
      order_index: 0,
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (slide: HeroSlide) => {
    setEditingSlide({ ...slide });
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E31837]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2A4A]">Hero Slider</h1>
          <p className="text-gray-500 mt-1">Anasayfadaki tam ekran sliderı yönetin</p>
        </div>
        <Button onClick={openNewModal} className="bg-[#E31837] hover:bg-[#C41230]">
          <Plus className="w-4 h-4 mr-2" />
          Yeni Slayt
        </Button>
      </div>

      {/* Info Card */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ImageIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-blue-900">Bilgi</h3>
            <p className="text-sm text-blue-700 mt-1">
              Resim URL'si olarak imgbb.co veya benzeri bir servisten aldığınız doğrudan linki kullanabilirsiniz. 
              Örnek: https://i.ibb.co/xxxxx/image.jpg
            </p>
          </div>
        </div>
      </Card>

      {/* Slides List */}
      <div className="space-y-4">
        {slides.map((slide, index) => (
          <Card key={slide.id} className={`p-4 ${!slide.is_active ? 'opacity-60' : ''}`}>
            <div className="flex items-start gap-4">
              {/* Order Controls */}
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => handleMoveOrder(slide, 'up')}
                  disabled={index === 0}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <span className="text-xs text-center text-gray-500">{index + 1}</span>
                <button
                  onClick={() => handleMoveOrder(slide, 'down')}
                  disabled={index === slides.length - 1}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Image Preview */}
              <div className="w-32 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {slide.image_url ? (
                  <img
                    src={slide.image_url}
                    alt={slide.title_tr}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-[#1B2A4A] truncate">{slide.title_tr}</h3>
                <p className="text-sm text-gray-500 truncate">{slide.subtitle_tr}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                  <span>TR: {slide.title_tr}</span>
                  {slide.title_en && <span>EN: {slide.title_en}</span>}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleActive(slide)}
                  className={`p-2 rounded-lg transition-colors ${
                    slide.is_active ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'
                  }`}
                  title={slide.is_active ? 'Gizle' : 'Aktif Et'}
                >
                  {slide.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => openEditModal(slide)}
                  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                  title="Düzenle"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(slide.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}

        {slides.length === 0 && (
          <Card className="p-12 text-center">
            <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz slayt yok</h3>
            <p className="text-gray-500 mb-4">Anasayfada gösterilecek slayt ekleyin</p>
            <Button onClick={openNewModal} className="bg-[#E31837] hover:bg-[#C41230]">
              <Plus className="w-4 h-4 mr-2" />
              İlk Slaytı Ekle
            </Button>
          </Card>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && editingSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingSlide.id ? 'Slayt Düzenle' : 'Yeni Slayt'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6">
              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resim URL <span className="text-red-500">*</span>
                </label>
                <Input
                  type="url"
                  value={editingSlide.image_url}
                  onChange={(e) => setEditingSlide({ ...editingSlide, image_url: e.target.value })}
                  placeholder="https://i.ibb.co/xxxxx/image.jpg"
                  required
                />
                {editingSlide.image_url && (
                  <div className="mt-2 w-full h-32 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={editingSlide.image_url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Turkish Content */}
              <div className="space-y-4">
                <h3 className="font-semibold text-[#1B2A4A] border-b pb-2">Türkçe İçerik</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Başlık (TR) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="text"
                    value={editingSlide.title_tr}
                    onChange={(e) => setEditingSlide({ ...editingSlide, title_tr: e.target.value })}
                    placeholder="Kaliteyi Birlikte İnşa Ediyoruz"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Alt Başlık (TR)
                  </label>
                  <Input
                    type="text"
                    value={editingSlide.subtitle_tr}
                    onChange={(e) => setEditingSlide({ ...editingSlide, subtitle_tr: e.target.value })}
                    placeholder="Altınbaş Genç Kalite Kulübüne hoş geldiniz"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buton Metni (TR)
                  </label>
                  <Input
                    type="text"
                    value={editingSlide.cta_text_tr}
                    onChange={(e) => setEditingSlide({ ...editingSlide, cta_text_tr: e.target.value })}
                    placeholder="Keşfet"
                  />
                </div>
              </div>

              {/* English Content */}
              <div className="space-y-4">
                <h3 className="font-semibold text-[#1B2A4A] border-b pb-2">English Content</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title (EN)
                  </label>
                  <Input
                    type="text"
                    value={editingSlide.title_en}
                    onChange={(e) => setEditingSlide({ ...editingSlide, title_en: e.target.value })}
                    placeholder="Building Quality Together"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subtitle (EN)
                  </label>
                  <Input
                    type="text"
                    value={editingSlide.subtitle_en}
                    onChange={(e) => setEditingSlide({ ...editingSlide, subtitle_en: e.target.value })}
                    placeholder="Welcome to Altinbas Young Quality Club"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Button Text (EN)
                  </label>
                  <Input
                    type="text"
                    value={editingSlide.cta_text_en}
                    onChange={(e) => setEditingSlide({ ...editingSlide, cta_text_en: e.target.value })}
                    placeholder="Explore"
                  />
                </div>
              </div>

              {/* CTA Link */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Buton Linki
                </label>
                <Input
                  type="text"
                  value={editingSlide.cta_link}
                  onChange={(e) => setEditingSlide({ ...editingSlide, cta_link: e.target.value })}
                  placeholder="/hakkimizda"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={editingSlide.is_active}
                  onChange={(e) => setEditingSlide({ ...editingSlide, is_active: e.target.checked })}
                  className="w-4 h-4 text-[#E31837] rounded focus:ring-[#E31837]"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                  Aktif (sitede göster)
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  className="bg-[#E31837] hover:bg-[#C41230]"
                >
                  {editingSlide.id ? 'Güncelle' : 'Ekle'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
