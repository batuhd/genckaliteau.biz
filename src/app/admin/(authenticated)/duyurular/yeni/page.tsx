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
  Tag,
  Eye,
  FileText,
  Type,
  AlignLeft,
  Settings,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
} from "lucide-react";
import Link from "next/link";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { z } from "zod";
import { sanitizeUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";

// Zod validasyon şeması
const announcementSchema = z.object({
  title_tr: z
    .string()
    .min(1, "Başlık gereklidir")
    .max(200, "Başlık 200 karakterden uzun olamaz"),
  title_en: z
    .string()
    .max(200, "Başlık 200 karakterden uzun olamaz")
    .optional()
    .or(z.literal("")),
  slug: z
    .string()
    .min(1, "Slug gereklidir")
    .regex(/^[a-z0-9-]+$/, "Slug sadece küçük harf, rakam ve tire içerebilir"),
  content_tr: z.string().max(50000, "İçerik 50000 karakterden uzun olamaz"),
  content_en: z
    .string()
    .max(50000, "İçerik 50000 karakterden uzun olamaz")
    .optional()
    .or(z.literal("")),
  excerpt_tr: z
    .string()
    .max(500, "Özet 500 karakterden uzun olamaz")
    .optional()
    .or(z.literal("")),
  excerpt_en: z
    .string()
    .max(500, "Özet 500 karakterden uzun olamaz")
    .optional()
    .or(z.literal("")),
  image_url: z
    .string()
    .url("Geçerli bir URL giriniz")
    .optional()
    .or(z.literal(""))
    .refine((url) => !url || url.startsWith("http"), {
      message: "Sadece HTTP/HTTPS URL kabul edilir",
    }),
  category: z
    .string()
    .max(100, "Kategori 100 karakterden uzun olamaz")
    .optional()
    .or(z.literal("")),
  is_published: z.boolean(),
});

/**
 * 3 adımlı stepper tanımları
 */
const steps = [
  {
    id: "basic",
    title: "Temel Bilgiler",
    description: "Başlık ve URL",
    icon: <Type className="w-5 h-5" />,
  },
  {
    id: "content",
    title: "İçerik",
    description: "Duyuru metni",
    icon: <AlignLeft className="w-5 h-5" />,
  },
  {
    id: "settings",
    title: "Ayarlar",
    description: "Yayın ve görsel",
    icon: <Settings className="w-5 h-5" />,
  },
];

export default function NewAnnouncementPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const [errors, setErrors] = useState<string[]>([]);
  const [showExitWarning, setShowExitWarning] = useState(false);

  const [formData, setFormData] = useState({
    title_tr: "",
    title_en: "",
    slug: "",
    content_tr: "",
    content_en: "",
    excerpt_tr: "",
    excerpt_en: "",
    image_url: "",
    category: "",
    is_published: false,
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

  /**
   * Adım validasyonu
   */
  const validateStep = useCallback(
    (step: number): boolean => {
      const newErrors: string[] = [];

      if (step === 0) {
        // Temel Bilgiler validasyonu
        if (!formData.title_tr.trim()) {
          newErrors.push("Türkçe başlık gereklidir");
        }
        if (!formData.slug.trim()) {
          newErrors.push("URL slug gereklidir");
        } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
          newErrors.push("Slug sadece küçük harf, rakam ve tire içerebilir");
        }
      }

      if (step === 1) {
        // İçerik validasyonu
        if (!formData.content_tr.trim()) {
          newErrors.push("Türkçe içerik gereklidir");
        }
      }

      setErrors(newErrors);
      return newErrors.length === 0;
    },
    [formData],
  );

  const handleNext = () => {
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

  const handleSubmit = async () => {
    // Son adım validasyonu
    if (!validateStep(currentStep)) {
      return;
    }

    setIsLoading(true);

    try {
      // Zod validasyonu
      const result = announcementSchema.safeParse(formData);
      if (!result.success) {
        const errorMessages = result.error.issues.map((err) => err.message);
        toast.error(`Validasyon hatası: ${errorMessages.join(", ")}`);
        setIsLoading(false);
        return;
      }

      // URL sanitizasyonu
      const sanitizedData = {
        ...formData,
        image_url: formData.image_url
          ? sanitizeUrl(formData.image_url) || ""
          : "",
      };

      const { error } = await supabase.from("announcements").insert({
        ...sanitizedData,
        published_at: formData.is_published ? new Date().toISOString() : null,
      });

      if (error) throw error;

      toast.success("Duyuru başarıyla oluşturuldu");
      router.push("/admin/duyurular");
      router.refresh();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTitleChange = (value: string, langCode: "tr" | "en") => {
    setFormData((prev) => ({
      ...prev,
      [`title_${langCode}`]: value,
      ...(langCode === "tr" && !prev.slug ? { slug: generateSlug(value) } : {}),
    }));
  };

  const handleExit = () => {
    if (formData.title_tr || formData.content_tr) {
      setShowExitWarning(true);
    } else {
      router.push("/admin/duyurular");
    }
  };

  const handleSaveAsDraft = async () => {
    setIsLoading(true);
    try {
      const sanitizedData = {
        ...formData,
        is_published: false,
        image_url: formData.image_url
          ? sanitizeUrl(formData.image_url) || ""
          : "",
      };

      const { error } = await supabase.from("announcements").insert({
        ...sanitizedData,
        published_at: null,
      });

      if (error) throw error;

      toast.success("Duyuru taslak olarak kaydedildi");
      router.push("/admin/duyurular");
    } catch (error) {
      toast.error("Taslak kaydedilirken hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  // Adım 1: Temel Bilgiler
  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Dil Toggle */}
      <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit">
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

      {/* Başlık */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Başlık {lang === "en" && "(English)"}{" "}
          <span className="text-red-500">*</span>
        </label>
        <Input
          value={lang === "tr" ? formData.title_tr : formData.title_en}
          onChange={(e) => handleTitleChange(e.target.value, lang)}
          placeholder={
            lang === "tr" ? "Duyuru başlığı girin" : "Enter announcement title"
          }
          className="text-lg"
        />
        {lang === "tr" && (
          <p className="text-xs text-gray-500 mt-1">
            💡 Bu başlık URL&apos;de de kullanılacak
          </p>
        )}
      </div>

      {/* Slug (sadece TR'de) */}
      {lang === "tr" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            URL Adresi
          </label>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm whitespace-nowrap">
              /duyurular/
            </span>
            <Input
              value={formData.slug}
              onChange={(e) =>
                setFormData({ ...formData, slug: e.target.value })
              }
              placeholder="ornek-duyuru"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Başlıktan otomatik oluşturulur, isterseniz düzenleyebilirsiniz
          </p>
        </div>
      )}
    </div>
  );

  // Adım 2: İçerik
  const renderStep2 = () => (
    <div className="space-y-6">
      {/* Dil Toggle */}
      <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit">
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

      {/* İçerik */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          İçerik {lang === "en" && "(English)"}{" "}
          <span className="text-red-500">*</span>
        </label>
        <MarkdownEditor
          value={lang === "tr" ? formData.content_tr : formData.content_en}
          onChange={(value) =>
            setFormData({ ...formData, [`content_${lang}`]: value })
          }
          placeholder={
            lang === "tr"
              ? "Duyuru içeriğini yazın..."
              : "Write announcement content..."
          }
          height="250px"
        />
      </div>

      {/* Özet */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Kısa Özet {lang === "en" && "(English)"}{" "}
          <span className="text-gray-400 font-normal">(opsiyonel)</span>
        </label>
        <textarea
          value={lang === "tr" ? formData.excerpt_tr : formData.excerpt_en}
          onChange={(e) =>
            setFormData({ ...formData, [`excerpt_${lang}`]: e.target.value })
          }
          placeholder={
            lang === "tr"
              ? "Google arama sonuçlarında görünecek kısa açıklama..."
              : "Short description for SEO..."
          }
          rows={3}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837] resize-none"
        />
        <p className="text-xs text-gray-500 mt-1">
          Boş bırakırsanız içeriğin ilk 150 karakteri kullanılır
        </p>
      </div>
    </div>
  );

  // Adım 3: Ayarlar
  const renderStep3 = () => (
    <div className="space-y-6">
      {/* Yayın Ayarları */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Eye className="w-5 h-5 text-[#E31837]" />
          <h3 className="font-semibold text-[#1B2A4A]">Yayın Ayarları</h3>
        </div>

        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
          <input
            type="checkbox"
            checked={formData.is_published}
            onChange={(e) =>
              setFormData({ ...formData, is_published: e.target.checked })
            }
            className="w-5 h-5 rounded border-gray-300 text-[#E31837] focus:ring-[#E31837]"
          />
          <div>
            <span className="text-sm font-medium text-gray-900">
              Hemen Yayınla
            </span>
            <p className="text-xs text-gray-500">
              İşaretlerseniz duyuru anında yayınlanır
            </p>
          </div>
        </label>

        {!formData.is_published && (
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800">
              ✓ Duyuru taslak olarak kaydedilecek
            </p>
          </div>
        )}
      </Card>

      {/* Kapak Fotoğrafı */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <ImageIcon className="w-5 h-5 text-[#E31837]" />
          <h3 className="font-semibold text-[#1B2A4A]">Kapak Fotoğrafı</h3>
        </div>

        <Input
          type="url"
          value={formData.image_url}
          onChange={(e) =>
            setFormData({ ...formData, image_url: e.target.value })
          }
          placeholder="https://i.ibb.co/xxxxx/image.jpg"
        />

        <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-700 flex items-center gap-1">
          <Globe className="w-3 h-3" />
          <strong>imgbb.co</strong>&apos;ya yükleyip linki yapıştırabilirsiniz
        </div>

        {formData.image_url && (
          <div className="mt-3 aspect-video bg-gray-100 rounded-lg overflow-hidden border">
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
      </Card>

      {/* Kategori */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Tag className="w-5 h-5 text-[#E31837]" />
          <h3 className="font-semibold text-[#1B2A4A]">Kategori</h3>
        </div>

        <Input
          value={formData.category}
          onChange={(e) =>
            setFormData({ ...formData, category: e.target.value })
          }
          placeholder="Genel"
        />
        <p className="text-xs text-gray-500 mt-2">
          <span className="text-gray-400">(opsiyonel)</span> Örn: Etkinlik,
          Duyuru, Sosyal Sorumluluk
        </p>
      </Card>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleExit}
          >
            <ArrowLeft className="w-4 h-4" />
            Geri
          </Button>
          <div>
            <h1 className="font-heading font-bold text-2xl text-[#1B2A4A]">
              Yeni Duyuru
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Adım {currentStep + 1} / {steps.length}:{" "}
              {steps[currentStep].title}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                  index === currentStep &&
                    "bg-[#E31837] text-white border-[#E31837] scale-110",
                  index < currentStep &&
                    "bg-green-500 text-white border-green-500",
                  index > currentStep &&
                    "bg-white text-gray-400 border-gray-300",
                )}
              >
                {index < currentStep ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  step.icon
                )}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-16 h-1 mx-2 transition-all",
                    index < currentStep ? "bg-green-500" : "bg-gray-200",
                  )}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-sm">
          {steps.map((step, index) => (
            <span
              key={step.id}
              className={cn(
                "text-xs font-medium",
                index === currentStep && "text-[#E31837]",
                index < currentStep && "text-green-600",
                index > currentStep && "text-gray-400",
              )}
            >
              {step.title}
            </span>
          ))}
        </div>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm font-medium text-red-800 mb-2">
            Lütfen aşağıdaki hataları düzeltin:
          </p>
          <ul className="text-sm text-red-700 list-disc list-inside space-y-1">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Step Content */}
      <Card className="p-6 mb-6">
        {currentStep === 0 && renderStep1()}
        {currentStep === 1 && renderStep2()}
        {currentStep === 2 && renderStep3()}
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <div>
          {currentStep === 0 ? (
            <Button type="button" variant="outline" onClick={handleExit}>
              İptal
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={handlePrevious}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Geri
            </Button>
          )}
        </div>

        <div>
          {currentStep < steps.length - 1 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
            >
              Devam Et
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              isLoading={isLoading}
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-[#1B2A4A] mb-2">
              Kaydedilmemiş Değişiklikler
            </h3>
            <p className="text-gray-600 mb-6">
              Formdan çıkmak istiyorsunuz. Değişikliklerinizi kaydetmeden çıkmak
              mı yoksa taslak olarak kaydedip çıkmak mı istiyorsunuz?
            </p>
            <div className="flex flex-col gap-3">
              <Button
                onClick={handleSaveAsDraft}
                isLoading={isLoading}
                className="w-full bg-[#E31837] hover:bg-[#C41230]"
              >
                Taslak Olarak Kaydet ve Çık
              </Button>
              <Button
                onClick={() => router.push("/admin/duyurular")}
                variant="outline"
                className="w-full"
              >
                Kaydetmeden Çık
              </Button>
              <Button
                onClick={() => setShowExitWarning(false)}
                variant="ghost"
                className="w-full"
              >
                İptal, Düzenlemeye Devam Et
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
