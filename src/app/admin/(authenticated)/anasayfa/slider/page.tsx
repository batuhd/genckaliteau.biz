"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import {
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  Video,
  X,
  Save,
  Globe,
} from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";

interface HeroSlide {
  id: string;
  title_tr: string;
  title_en: string;
  subtitle_tr: string;
  subtitle_en: string;
  image_url: string;
  media_type: 'image' | 'video';
  video_url: string;
  show_logo: boolean;
  cta_text_tr: string;
  cta_text_en: string;
  cta_link: string;
  order_index: number;
  is_active: boolean;
}

/**
 * Hero slider yönetimi sayfası
 */
export default function HeroSliderAdminPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLang, setModalLang] = useState<"tr" | "en">("tr");
  const supabase = createClient();

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const { data, error } = await supabase
        .from("hero_slides")
        .select(
          "id, title_tr, title_en, subtitle_tr, subtitle_en, image_url, media_type, video_url, show_logo, cta_text_tr, cta_text_en, cta_link, order_index, is_active",
        )
        .order("order_index", { ascending: true });

      if (error) throw error;
      setSlides(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Slaytlar yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;

    try {
      const slideData = {
        title_tr: editingSlide.title_tr || null,
        title_en: editingSlide.title_en || null,
        subtitle_tr: editingSlide.subtitle_tr || null,
        subtitle_en: editingSlide.subtitle_en || null,
        image_url: editingSlide.media_type === 'image' ? (editingSlide.image_url || null) : null,
        media_type: editingSlide.media_type,
        video_url: editingSlide.media_type === 'video' ? (editingSlide.video_url || null) : null,
        show_logo: editingSlide.show_logo,
        cta_text_tr: editingSlide.cta_text_tr || null,
        cta_text_en: editingSlide.cta_text_en || null,
        cta_link: editingSlide.cta_link || null,
        is_active: editingSlide.is_active,
      };

      if (editingSlide.id) {
        const { error } = await supabase
          .from("hero_slides")
          .update(slideData)
          .eq("id", editingSlide.id);

        if (error) throw error;
        toast.success("Slayt güncellendi");
      } else {
        const maxOrder = Math.max(...slides.map((s) => s.order_index), -1);
        const { error } = await supabase
          .from("hero_slides")
          .insert({ ...slideData, order_index: maxOrder + 1 });

        if (error) throw error;
        toast.success("Yeni slayt eklendi");
      }

      setIsModalOpen(false);
      setEditingSlide(null);
      setModalLang("tr");
      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Slayt kaydedilirken hata:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu slaytı silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase
        .from("hero_slides")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Slayt silindi");
      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Slayt silinirken hata:", error);
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    try {
      const { error } = await supabase
        .from("hero_slides")
        .update({ is_active: !slide.is_active })
        .eq("id", slide.id);

      if (error) throw error;
      toast.success(slide.is_active ? "Slayt gizlendi" : "Slayt aktif edildi");
      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Slayt durumu güncellenirken hata:", error);
    }
  };

  const handleMoveOrder = async (
    slide: HeroSlide,
    direction: "up" | "down",
  ) => {
    const currentIndex = slides.findIndex((s) => s.id === slide.id);
    if (
      (direction === "up" && currentIndex === 0) ||
      (direction === "down" && currentIndex === slides.length - 1)
    ) {
      return;
    }

    const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    const swapSlide = slides[swapIndex];

    try {
      await Promise.all([
        supabase
          .from("hero_slides")
          .update({ order_index: swapSlide.order_index })
          .eq("id", slide.id),
        supabase
          .from("hero_slides")
          .update({ order_index: slide.order_index })
          .eq("id", swapSlide.id),
      ]);

      fetchSlides();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Slayt sıralaması güncellenirken hata:", error);
    }
  };

  const openNewModal = () => {
    setEditingSlide({
      id: "",
      title_tr: "",
      title_en: "",
      subtitle_tr: "",
      subtitle_en: "",
      image_url: "",
      media_type: "image",
      video_url: "",
      show_logo: false,
      cta_text_tr: "Keşfet",
      cta_text_en: "Explore",
      cta_link: "/hakkimizda",
      order_index: 0,
      is_active: true,
    });
    setModalLang("tr");
    setIsModalOpen(true);
  };

  const openEditModal = (slide: HeroSlide) => {
    setEditingSlide({
      ...slide,
      image_url: slide.image_url || "",
      video_url: slide.video_url || "",
      media_type: slide.media_type || "image",
      show_logo: slide.show_logo ?? false,
      title_en: slide.title_en || "",
      subtitle_tr: slide.subtitle_tr || "",
      subtitle_en: slide.subtitle_en || "",
      cta_text_tr: slide.cta_text_tr || "",
      cta_text_en: slide.cta_text_en || "",
      cta_link: slide.cta_link || "",
    });
    setModalLang("tr");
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
          <p className="text-gray-500 mt-1">
            Anasayfadaki tam ekran sliderı yönetin
          </p>
        </div>
        <Button
          onClick={openNewModal}
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
        >
          <Plus className="w-4 h-4" />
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
              Resim veya video URL&apos;si ekleyebilirsiniz. Video için
              Cloudinary, Google Drive veya benzeri bir servisten
              aldığınız doğrudan .mp4 linkini kullanabilirsiniz.
            </p>
          </div>
        </div>
      </Card>

      {/* Slides List */}
      <div className="space-y-4">
        {slides.map((slide, index) => (
          <Card
            key={slide.id}
            className={cn("p-4", !slide.is_active && "opacity-60")}
          >
            <div className="flex items-start gap-4">
              {/* Order Controls */}
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => handleMoveOrder(slide, "up")}
                  disabled={index === 0}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <span className="text-xs text-center text-gray-500">
                  {index + 1}
                </span>
                <button
                  onClick={() => handleMoveOrder(slide, "down")}
                  disabled={index === slides.length - 1}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Image/Video Preview */}
              <div className="w-32 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                {slide.media_type === 'video' && slide.video_url ? (
                  <>
                    <video
                      src={slide.video_url}
                      className="w-full h-full object-cover"
                      muted
                    />
                    <div className="absolute top-1 right-1 bg-black/60 rounded px-1.5 py-0.5">
                      <Video className="w-3 h-3 text-white" />
                    </div>
                  </>
                ) : slide.image_url ? (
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
                <h3 className="font-semibold text-[#1B2A4A] truncate">
                  {slide.title_tr}
                </h3>
                <p className="text-sm text-gray-500 truncate">
                  {slide.subtitle_tr}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  {slide.media_type === 'video' && (
                    <span className="text-xs bg-purple-100 px-2 py-0.5 rounded text-purple-700 flex items-center gap-1">
                      <Video className="w-3 h-3" /> Video
                    </span>
                  )}
                  {slide.show_logo && (
                    <span className="text-xs bg-amber-100 px-2 py-0.5 rounded text-amber-700">
                      🏷️ Logo
                    </span>
                  )}
                  {slide.title_en && (
                    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                      🇬🇧 EN mevcut
                    </span>
                  )}
                  {!slide.is_active && (
                    <span className="text-xs bg-gray-200 px-2 py-0.5 rounded text-gray-500">
                      Gizli
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleActive(slide)}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    slide.is_active
                      ? "text-green-600 hover:bg-green-50"
                      : "text-gray-400 hover:bg-gray-100",
                  )}
                  title={slide.is_active ? "Gizle" : "Aktif Et"}
                >
                  {slide.is_active ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Henüz slayt yok
            </h3>
            <p className="text-gray-500 mb-4">
              Anasayfada gösterilecek slayt ekleyin
            </p>
            <Button
              onClick={openNewModal}
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
            >
              <Plus className="w-4 h-4" />
              İlk Slaytı Ekle
            </Button>
          </Card>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && editingSlide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="sticky top-0 bg-white p-6 border-b border-gray-100 flex items-center justify-between z-10 rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold text-[#1B2A4A]">
                  {editingSlide.id ? "Slayt Düzenle" : "Yeni Slayt"}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {editingSlide.id
                    ? "Slider içeriğini güncelleyin"
                    : "Anasayfaya yeni bir slayt ekleyin"}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Body - 2 Kolonlu Yapı */}
            <form onSubmit={handleSave} className="p-6">
              {/* Language Toggle */}
              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit mb-6">
                <button
                  type="button"
                  onClick={() => setModalLang("tr")}
                  className={cn(
                    "px-4 py-2 rounded-md text-sm font-medium transition-all",
                    modalLang === "tr"
                      ? "bg-white text-[#E31837] shadow-sm"
                      : "text-gray-600 hover:text-gray-900",
                  )}
                >
                  🇹🇷 Türkçe
                </button>
                <button
                  type="button"
                  onClick={() => setModalLang("en")}
                  className={cn(
                    "px-4 py-2 rounded-md text-sm font-medium transition-all",
                    modalLang === "en"
                      ? "bg-white text-[#E31837] shadow-sm"
                      : "text-gray-600 hover:text-gray-900",
                  )}
                >
                  🇬🇧 English
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Sol Kolon - Medya */}
                <div className="space-y-4">
                  {/* Media Type Toggle */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Medya Türü
                    </label>
                    <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingSlide({
                            ...editingSlide,
                            media_type: "image",
                          })
                        }
                        className={cn(
                          "flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2",
                          editingSlide.media_type === "image"
                            ? "bg-white text-[#E31837] shadow-sm"
                            : "text-gray-600 hover:text-gray-900",
                        )}
                      >
                        <ImageIcon className="w-4 h-4" />
                        Resim
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingSlide({
                            ...editingSlide,
                            media_type: "video",
                          })
                        }
                        className={cn(
                          "flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2",
                          editingSlide.media_type === "video"
                            ? "bg-white text-[#E31837] shadow-sm"
                            : "text-gray-600 hover:text-gray-900",
                        )}
                      >
                        <Video className="w-4 h-4" />
                        Video
                      </button>
                    </div>
                  </div>

                  {/* Video URL - sadece video modunda */}
                  {editingSlide.media_type === "video" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Video className="w-4 h-4 inline mr-1" />
                        Video URL{" "}
                        <span className="text-gray-400 font-normal">(opsiyonel)</span>
                      </label>
                      <Input
                        type="url"
                        value={editingSlide.video_url || ""}
                        onChange={(e) =>
                          setEditingSlide({
                            ...editingSlide,
                            video_url: e.target.value,
                          })
                        }
                        placeholder="https://res.cloudinary.com/.../video.mp4"
                      />
                      <p className="text-xs text-gray-500 mt-1.5">
                        💡 Cloudinary veya benzeri servisten .mp4 linki
                      </p>
                    </div>
                  )}

                  {/* Image URL - sadece resim modunda */}
                  {editingSlide.media_type === "image" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <ImageIcon className="w-4 h-4 inline mr-1" />
                        Görsel URL{" "}
                        <span className="text-gray-400 font-normal">(opsiyonel)</span>
                      </label>
                      <Input
                        type="url"
                        value={editingSlide.image_url || ""}
                        onChange={(e) =>
                          setEditingSlide({
                            ...editingSlide,
                            image_url: e.target.value,
                          })
                        }
                        placeholder="https://i.ibb.co/xxxxx/image.jpg"
                      />
                      <p className="text-xs text-gray-500 mt-1.5">
                        💡 imgbb.co&apos;ya yükleyebilirsiniz
                      </p>
                    </div>
                  )}

                  {/* Preview */}
                  {editingSlide.media_type === "video" && editingSlide.video_url ? (
                    <div className="aspect-[16/9] bg-gray-100 rounded-lg overflow-hidden border">
                      <video
                        src={editingSlide.video_url}
                        className="w-full h-full object-cover"
                        muted
                        loop
                        playsInline
                        autoPlay
                        onError={(e) => {
                          (e.target as HTMLVideoElement).style.display = "none";
                        }}
                      />
                    </div>
                  ) : editingSlide.media_type === "image" && editingSlide.image_url ? (
                    <div className="aspect-[16/9] bg-gray-100 rounded-lg overflow-hidden border">
                      <img
                        src={editingSlide.image_url}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="aspect-[16/9] bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400">
                      {editingSlide.media_type === "video" ? (
                        <>
                          <Video className="w-12 h-12 mb-2" />
                          <span className="text-sm">Video önizlemesi</span>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-12 h-12 mb-2" />
                          <span className="text-sm">Görsel önizlemesi</span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Logo Overlay Toggle */}
                  <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <input
                      type="checkbox"
                      id="show_logo"
                      checked={editingSlide.show_logo}
                      onChange={(e) =>
                        setEditingSlide({
                          ...editingSlide,
                          show_logo: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                    />
                    <label
                      htmlFor="show_logo"
                      className="text-sm font-medium text-gray-700"
                    >
                      🏷️ Yazının üstünde logo göster
                    </label>
                  </div>

                  {/* Aktif Toggle */}
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={editingSlide.is_active}
                      onChange={(e) =>
                        setEditingSlide({
                          ...editingSlide,
                          is_active: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-[#E31837] rounded focus:ring-[#E31837]"
                    />
                    <label
                      htmlFor="is_active"
                      className="text-sm font-medium text-gray-700"
                    >
                      Sitede göster
                    </label>
                  </div>
                </div>

                {/* Sağ Kolon - İçerik */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Başlık{" "}
                      <span className="text-gray-400 font-normal">
                        (opsiyonel)
                      </span>
                    </label>
                    <Input
                      type="text"
                      value={
                        modalLang === "tr"
                          ? editingSlide.title_tr
                          : editingSlide.title_en
                      }
                      onChange={(e) =>
                        setEditingSlide({
                          ...editingSlide,
                          [modalLang === "tr" ? "title_tr" : "title_en"]:
                            e.target.value,
                        })
                      }
                      placeholder={
                        modalLang === "tr"
                          ? "Kaliteyi Birlikte İnşa Ediyoruz"
                          : "Building Quality Together"
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alt Başlık{" "}
                      <span className="text-gray-400 font-normal">
                        (opsiyonel)
                      </span>
                    </label>
                    <Input
                      type="text"
                      value={
                        modalLang === "tr"
                          ? editingSlide.subtitle_tr
                          : editingSlide.subtitle_en
                      }
                      onChange={(e) =>
                        setEditingSlide({
                          ...editingSlide,
                          [modalLang === "tr" ? "subtitle_tr" : "subtitle_en"]:
                            e.target.value,
                        })
                      }
                      placeholder={
                        modalLang === "tr"
                          ? "Altınbaş Genç Kalite Kulübüne hoş geldiniz"
                          : "Welcome to Altinbas Young Quality Club"
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Buton Metni{" "}
                      <span className="text-gray-400 font-normal">
                        (opsiyonel)
                      </span>
                    </label>
                    <Input
                      type="text"
                      value={
                        modalLang === "tr"
                          ? editingSlide.cta_text_tr
                          : editingSlide.cta_text_en
                      }
                      onChange={(e) =>
                        setEditingSlide({
                          ...editingSlide,
                          [modalLang === "tr" ? "cta_text_tr" : "cta_text_en"]:
                            e.target.value,
                        })
                      }
                      placeholder={modalLang === "tr" ? "Keşfet" : "Explore"}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Buton Linki{" "}
                      <span className="text-gray-400 font-normal">
                        (opsiyonel)
                      </span>
                    </label>
                    <Input
                      type="text"
                      value={editingSlide.cta_link}
                      onChange={(e) =>
                        setEditingSlide({
                          ...editingSlide,
                          cta_link: e.target.value,
                        })
                      }
                      placeholder="/hakkimizda"
                    />
                    <p className="text-xs text-gray-500 mt-1.5">
                      💡 Butona tıklanınca yönlendirilecek sayfa
                    </p>
                  </div>
                </div>
              </div>
            </form>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white p-6 border-t border-gray-100 flex justify-end gap-3 rounded-b-2xl">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                İptal
              </Button>
              <Button
                type="submit"
                onClick={handleSave}
                className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              >
                <Save className="w-4 h-4" />
                {editingSlide.id ? "Güncelle" : "Ekle"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
