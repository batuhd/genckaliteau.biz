"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import {
  ArrowLeft,
  Save,
  Image as ImageIcon,
  Globe,
  MapPin,
  Calendar,
  Clock,
  Eye,
  Sparkles,
  ExternalLink,
  AlertTriangle,
  Type,
  AlignLeft,
  Settings,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";

const steps = [
  { id: "basic", title: "Temel Bilgiler", icon: <Type className="w-5 h-5" /> },
  { id: "content", title: "Detaylar", icon: <AlignLeft className="w-5 h-5" /> },
  { id: "settings", title: "Ayarlar", icon: <Settings className="w-5 h-5" /> },
];

export default function NewEventPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const [errors, setErrors] = useState<string[]>([]);
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [showPopupConfirm, setShowPopupConfirm] = useState(false);
  const [existingPopup, setExistingPopup] = useState<{
    id: string;
    title_tr: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    title_tr: "",
    title_en: "",
    slug: "",
    description_tr: "",
    description_en: "",
    location: "",
    event_date: "",
    event_time: "",
    event_end_date: "",
    image_url: "",
    registration_link: "",
    is_published: false,
    is_popup: false,
  });

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const handleTitleChange = (value: string, langCode: "tr" | "en") => {
    setFormData((prev) => ({
      ...prev,
      [`title_${langCode}`]: value,
      ...(langCode === "tr" && !prev.slug ? { slug: generateSlug(value) } : {}),
    }));
  };

  /**
   * Adım validasyonu
   */
  const validateStep = useCallback(
    (step: number): boolean => {
      const newErrors: string[] = [];

      if (step === 0) {
        if (!formData.title_tr.trim()) {
          newErrors.push("Türkçe etkinlik adı gereklidir");
        }
        if (!formData.slug.trim()) {
          newErrors.push("URL slug gereklidir");
        } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
          newErrors.push("Slug sadece küçük harf, rakam ve tire içerebilir");
        }
      }

      if (step === 1) {
        if (!formData.event_date) {
          newErrors.push("Etkinlik tarihi gereklidir");
        }
        if (!formData.description_tr.trim()) {
          newErrors.push("Türkçe açıklama gereklidir");
        }
      }

      setErrors(newErrors);
      return newErrors.length === 0;
    },
    [formData],
  );

  const handleNext = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (validateStep(currentStep) && currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
      setErrors([]);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setErrors([]);
    }
  };

  const handleExit = () => {
    if (formData.title_tr || formData.description_tr) {
      setShowExitWarning(true);
    } else {
      router.push("/admin/etkinlikler");
    }
  };

  const checkExistingPopup = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("id, title_tr")
        .eq("is_popup", true)
        .single();

      if (error && error.code !== "PGRST116") throw error;

      return data;
    } catch (error) {
      console.error("Popup kontrol hatası:", error);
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
          .from("events")
          .update({ is_popup: false })
          .eq("id", existingPopup.id);

        if (updateError) throw updateError;
      }

      // Combine date and time
      let eventDateTime = formData.event_date;
      if (formData.event_date && formData.event_time) {
        eventDateTime = new Date(
          `${formData.event_date}T${formData.event_time}`,
        ).toISOString();
      } else if (formData.event_date) {
        eventDateTime = new Date(formData.event_date).toISOString();
      }

      const { error } = await supabase.from("events").insert({
        title_tr: formData.title_tr,
        title_en: formData.title_en,
        slug: formData.slug,
        description_tr: formData.description_tr,
        description_en: formData.description_en,
        location: formData.location,
        event_date: eventDateTime,
        event_end_date: formData.event_end_date
          ? new Date(formData.event_end_date).toISOString()
          : null,
        image_url: formData.image_url,
        registration_link: formData.registration_link || null,
        is_published: formData.is_published,
        is_popup: formData.is_popup,
      });

      if (error) throw error;

      toast.success("Etkinlik başarıyla oluşturuldu");
      router.push("/admin/etkinlikler");
      router.refresh();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Etkinlik kaydetme hatası:", error);
    } finally {
      setIsLoading(false);
      setShowPopupConfirm(false);
      setExistingPopup(null);
    }
  };

  const renderLanguageToggle = () => (
    <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit mb-6">
      <button
        type="button"
        onClick={() => setLang("tr")}
        className={cn(
          "px-4 py-2 rounded-md text-sm font-medium transition-all",
          lang === "tr"
            ? "bg-white text-[#E31837] shadow-sm"
            : "text-gray-600 hover:text-gray-900",
        )}
      >
        🇹🇷 Türkçe
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={cn(
          "px-4 py-2 rounded-md text-sm font-medium transition-all",
          lang === "en"
            ? "bg-white text-[#E31837] shadow-sm"
            : "text-gray-600 hover:text-gray-900",
        )}
      >
        🇬🇧 English
      </button>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      {renderLanguageToggle()}

      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Etkinlik Adı {lang === "en" && "(EN)"}
              <span className="text-red-500">*</span>
            </label>
            <Input
              value={lang === "tr" ? formData.title_tr : formData.title_en}
              onChange={(e) => handleTitleChange(e.target.value, lang)}
              placeholder={
                lang === "tr" ? "Etkinlik adı girin" : "Enter event title"
              }
              className="text-lg"
            />
            {lang === "tr" && (
              <p className="text-xs text-gray-500 mt-1">
                Türkçe başlık zorunludur
              </p>
            )}
          </div>

          {lang === "tr" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL Slug <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-sm">/etkinlikler/</span>
                <Input
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  placeholder="ornek-etkinlik"
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Başlıktan otomatik oluşturulur, isterseniz düzenleyebilirsiniz
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      {renderLanguageToggle()}

      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Açıklama {lang === "en" && "(EN)"}
              <span className="text-red-500">*</span>
            </label>
            <MarkdownEditor
              value={
                lang === "tr"
                  ? formData.description_tr
                  : formData.description_en
              }
              onChange={(value) =>
                setFormData({
                  ...formData,
                  [`description_${lang}`]: value,
                })
              }
              placeholder={
                lang === "tr"
                  ? "Etkinlik açıklaması..."
                  : "Event description..."
              }
              height="250px"
            />
            {lang === "tr" && (
              <p className="text-xs text-gray-500 mt-1">
                Türkçe açıklama zorunludur
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Etkinlik Detayları
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Etkinlik Tarihi <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={formData.event_date}
                onChange={(e) =>
                  setFormData({ ...formData, event_date: e.target.value })
                }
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
                  onChange={(e) =>
                    setFormData({ ...formData, event_time: e.target.value })
                  }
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
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    event_end_date: e.target.value,
                  })
                }
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Konum
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Konum
              </label>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                <Input
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  placeholder="Altınbaş Üniversitesi"
                />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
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
              onChange={(e) =>
                setFormData({
                  ...formData,
                  is_published: e.target.checked,
                })
              }
              className="w-5 h-5 rounded border-gray-300 text-[#E31837] focus:ring-[#E31837]"
            />
            <div>
              <span className="text-sm font-medium text-gray-900">
                Hemen Yayınla
              </span>
              <p className="text-xs text-gray-500">
                İşaretlerseniz etkinlik anında yayınlanır
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
            <input
              type="checkbox"
              checked={formData.is_popup}
              onChange={(e) =>
                setFormData({ ...formData, is_popup: e.target.checked })
              }
              className="w-5 h-5 rounded border-gray-300 text-[#E31837] focus:ring-[#E31837]"
            />
            <div>
              <span className="text-sm font-medium text-gray-900 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Popup Olarak Göster
              </span>
              <p className="text-xs text-gray-500">
                Anasayfada popup olarak gösterilir
              </p>
            </div>
          </label>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <ImageIcon className="w-4 h-4" />
          Kapak Fotoğrafı
        </h3>

        <div className="space-y-3">
          <Input
            type="url"
            value={formData.image_url}
            onChange={(e) =>
              setFormData({ ...formData, image_url: e.target.value })
            }
            placeholder="https://i.ibb.co/xxxxx/image.jpg"
          />

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 flex items-start gap-2">
              <Globe className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>
                <strong>imgbb.co</strong>&apos;ya yükleyip direkt linki
                yapıştırabilirsiniz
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
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <ExternalLink className="w-4 h-4" />
          Başvuru Formu
        </h3>

        <div className="space-y-3">
          <Input
            type="url"
            value={formData.registration_link}
            onChange={(e) =>
              setFormData({
                ...formData,
                registration_link: e.target.value,
              })
            }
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
  );

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={handleExit}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Geri</span>
        </button>
        <h1 className="font-heading font-bold text-2xl text-[#1B2A4A]">
          Yeni Etkinlik
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Yeni bir etkinlik oluşturun
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                  currentStep === index
                    ? "bg-[#E31837] text-white"
                    : currentStep > index
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500",
                )}
              >
                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium",
                    currentStep === index
                      ? "bg-white text-[#E31837]"
                      : currentStep > index
                        ? "bg-green-500 text-white"
                        : "bg-gray-300 text-gray-600",
                  )}
                >
                  {currentStep > index ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className="text-sm font-medium hidden sm:block">
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-12 h-0.5 mx-2",
                    currentStep > index ? "bg-green-500" : "bg-gray-200",
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-red-800">
                Lütfen hataları düzeltin:
              </h4>
              <ul className="mt-1 text-sm text-red-700 list-disc list-inside">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Form Content */}
      <form
        id="event-form"
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
            e.preventDefault();
          }
        }}
      >
        {currentStep === 0
          ? renderStep1()
          : currentStep === 1
            ? renderStep2()
            : renderStep3()}
      </form>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className={cn("gap-2", currentStep === 0 && "invisible")}
        >
          <ChevronLeft className="w-4 h-4" />
          Geri
        </Button>

        <div className="flex gap-3">
          {currentStep < steps.length - 1 ? (
            <Button
              key="next-btn"
              type="button"
              onClick={handleNext}
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
            >
              Devam Et
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              key="submit-btn"
              type="submit"
              form="event-form"
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              isLoading={isLoading}
            >
              <Save className="w-4 h-4" />
              {formData.is_published ? "Yayınla" : "Taslak Olarak Kaydet"}
            </Button>
          )}
        </div>
      </div>

      {/* Exit Warning Modal */}
      {showExitWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
                <h2 className="text-xl font-bold text-[#1B2A4A]">
                  Değişiklikler Kaydedilmedi
                </h2>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600">
                Sayfadan ayrılırsanız yaptığınız değişiklikler kaybolacak. Devam
                etmek istiyor musunuz?
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowExitWarning(false)}
              >
                İptal
              </Button>
              <Button
                type="button"
                className="bg-[#E31837] hover:bg-[#C41230]"
                onClick={() => router.push("/admin/etkinlikler")}
              >
                Evet, Ayrıl
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Popup Değiştirme Onay Dialogu */}
      {showPopupConfirm && existingPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
                <h2 className="text-xl font-bold text-[#1B2A4A]">
                  Popup Değişikliği
                </h2>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                Şu anda <strong>&quot;{existingPopup.title_tr}&quot;</strong>{" "}
                etkinliği popup olarak gösteriliyor.
              </p>
              <p className="text-gray-600">
                Bu etkinliği popup olarak ayarlarsanız, mevcut popup
                kaldırılacak ve bu etkinlik popup olarak gösterilecek.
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
