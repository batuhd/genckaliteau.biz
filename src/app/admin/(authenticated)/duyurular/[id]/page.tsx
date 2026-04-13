"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import {
  ArrowLeft,
  Save,
  Trash2,
  Image as ImageIcon,
  Globe,
  Eye,
  Tag,
  FileText,
  Type,
  AlignLeft,
  Settings,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { z } from "zod";
import { sanitizeUrl, cn } from "@/lib/utils";

const steps = [
  { id: "basic", title: "Temel Bilgiler", icon: <Type className="w-5 h-5" /> },
  { id: "content", title: "İçerik", icon: <AlignLeft className="w-5 h-5" /> },
  { id: "settings", title: "Ayarlar", icon: <Settings className="w-5 h-5" /> },
];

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

interface EditAnnouncementPageProps {
  params: Promise<{ id: string }>;
}

export default function EditAnnouncementPage({
  params,
}: EditAnnouncementPageProps) {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [announcementId, setAnnouncementId] = useState<string>("");
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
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

  useEffect(() => {
    const fetchParams = async () => {
      const { id } = await params;
      setAnnouncementId(id);
      fetchAnnouncement(id);
    };
    fetchParams();
  }, [params]);

  const fetchAnnouncement = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from("announcements")
        .select(
          "title_tr, title_en, slug, content_tr, content_en, excerpt_tr, excerpt_en, image_url, category, is_published",
        )
        .eq("id", id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          title_tr: data.title_tr || "",
          title_en: data.title_en || "",
          slug: data.slug || "",
          content_tr: data.content_tr || "",
          content_en: data.content_en || "",
          excerpt_tr: data.excerpt_tr || "",
          excerpt_en: data.excerpt_en || "",
          image_url: data.image_url || "",
          category: data.category || "",
          is_published: data.is_published || false,
        });
      }
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Duyuru yüklenirken hata:", error);
    } finally {
      setIsFetching(false);
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      if (!formData.title_tr.trim()) {
        newErrors.title_tr = "Başlık gereklidir";
      }
      if (!formData.slug.trim()) {
        newErrors.slug = "Slug gereklidir";
      } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
        newErrors.slug = "Slug sadece küçük harf, rakam ve tire içerebilir";
      }
    }

    if (step === 1) {
      if (!formData.content_tr.trim()) {
        newErrors.content_tr = "İçerik gereklidir";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleExit = () => {
    setShowExitWarning(true);
  };

  const handleConfirmExit = () => {
    router.push("/admin/duyurular");
  };

  const handleSubmit = async () => {
    if (!validateStep(0) || !validateStep(1)) {
      setCurrentStep(0);
      return;
    }

    if (!announcementId) return;

    setIsLoading(true);

    try {
      const result = announcementSchema.safeParse(formData);
      if (!result.success) {
        const errors = result.error.issues.map((err) => err.message).join(", ");
        toast.error(`Validasyon hatası: ${errors}`);
        setIsLoading(false);
        return;
      }

      const sanitizedData = {
        ...formData,
        image_url: formData.image_url
          ? sanitizeUrl(formData.image_url) || ""
          : "",
      };

      const { error } = await supabase
        .from("announcements")
        .update({
          ...sanitizedData,
          published_at: formData.is_published ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", announcementId);

      if (error) throw error;

      toast.success("Duyuru başarıyla güncellendi");
      router.push("/admin/duyurular");
      router.refresh();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!announcementId) return;
    if (!confirm("Bu duyuruyu silmek istediğinize emin misiniz?")) return;

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from("announcements")
        .delete()
        .eq("id", announcementId);

      if (error) throw error;

      toast.success("Duyuru silindi");
      router.push("/admin/duyurular");
      router.refresh();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Duyuru silinirken hata:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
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

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
          <Type className="w-5 h-5 text-[#E31837]" />
          <div>
            <h2 className="font-semibold text-[#1B2A4A]">Başlık Bilgileri</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Duyuru başlığı ve URL slug
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Başlık {lang === "en" && "(EN)"}{" "}
              {lang === "tr" && <span className="text-red-500">*</span>}
            </label>
            <Input
              value={lang === "tr" ? formData.title_tr : formData.title_en}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  [`title_${lang}`]: e.target.value,
                })
              }
              placeholder={
                lang === "tr"
                  ? "Duyuru başlığı girin"
                  : "Enter announcement title"
              }
              className={cn("text-lg", errors.title_tr && "border-red-500")}
            />
            {errors.title_tr && lang === "tr" && (
              <p className="text-sm text-red-500 mt-1">{errors.title_tr}</p>
            )}
          </div>

          {lang === "tr" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL Slug <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-sm">/duyurular/</span>
                <Input
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  placeholder="ornek-duyuru"
                  className={cn("flex-1", errors.slug && "border-red-500")}
                />
              </div>
              {errors.slug && (
                <p className="text-sm text-red-500 mt-1">{errors.slug}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                💡 Başlıktan otomatik oluşturulur, isterseniz
                düzenleyebilirsiniz
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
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

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
          <AlignLeft className="w-5 h-5 text-[#E31837]" />
          <div>
            <h2 className="font-semibold text-[#1B2A4A]">İçerik Bilgileri</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Duyuru içeriği ve özeti
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              İçerik {lang === "en" && "(EN)"}{" "}
              {lang === "tr" && <span className="text-red-500">*</span>}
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
              height="300px"
            />
            {errors.content_tr && lang === "tr" && (
              <p className="text-sm text-red-500 mt-1">{errors.content_tr}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Özet {lang === "en" && "(EN)"}
            </label>
            <textarea
              value={lang === "tr" ? formData.excerpt_tr : formData.excerpt_en}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  [`excerpt_${lang}`]: e.target.value,
                })
              }
              placeholder={
                lang === "tr"
                  ? "Kısa özet (SEO için)"
                  : "Short excerpt (for SEO)"
              }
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
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
          <Eye className="w-5 h-5 text-[#E31837]" />
          <div>
            <h3 className="font-semibold text-[#1B2A4A]">Yayın Ayarları</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Yayınla veya taslak olarak kaydet
            </p>
          </div>
        </div>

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
              <span className="text-sm font-medium text-gray-900">Yayında</span>
              <p className="text-xs text-gray-500">
                İşaretli değilse taslak olarak kalır
              </p>
            </div>
          </label>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
          <ImageIcon className="w-5 h-5 text-[#E31837]" />
          <div>
            <h3 className="font-semibold text-[#1B2A4A]">Kapak Fotoğrafı</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Duyuru listesinde görünecek görsel
            </p>
          </div>
        </div>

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
            <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border relative">
              <Image
                src={formData.image_url}
                alt="Preview"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 600px"
              />
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
          <Tag className="w-5 h-5 text-[#E31837]" />
          <div>
            <h3 className="font-semibold text-[#1B2A4A]">Kategori</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Duyuruları gruplamak için kullanılır
            </p>
          </div>
        </div>

        <Input
          value={formData.category}
          onChange={(e) =>
            setFormData({ ...formData, category: e.target.value })
          }
          placeholder="Genel"
        />
        <p className="text-xs text-gray-500 mt-2">
          <span className="text-gray-400 font-normal">(opsiyonel)</span> Örn:
          Etkinlik, Duyuru, Sosyal Sorumluluk
        </p>
      </Card>
    </div>
  );

  if (isFetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E31837]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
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
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#1B2A4A]">
              Duyuru Düzenle
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Duyuruyu güncelleyin veya silin
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="text-red-600 border-red-200 hover:bg-red-50"
          onClick={handleDelete}
          disabled={isLoading}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Sil
        </Button>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "flex items-center gap-3",
                index < steps.length - 1 && "flex-1",
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                  index === currentStep
                    ? "bg-[#E31837] text-white"
                    : index < currentStep
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500",
                )}
              >
                {index < currentStep ? (
                  <Check className="w-5 h-5" />
                ) : (
                  step.icon
                )}
                <span className="hidden sm:inline font-medium text-sm">
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-4 transition-all",
                    index < currentStep ? "bg-green-500" : "bg-gray-200",
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="min-h-[400px]">
        {currentStep === 0 && renderStep1()}
        {currentStep === 1 && renderStep2()}
        {currentStep === 2 && renderStep3()}
      </div>

      <div className="flex items-center justify-between pt-6 border-t mt-8">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 0 || isLoading}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Önceki
        </Button>

        <div className="flex items-center gap-3">
          {currentStep === steps.length - 1 ? (
            <Button
              type="button"
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              onClick={handleSubmit}
              isLoading={isLoading}
            >
              <Save className="w-4 h-4" />
              Güncelle
            </Button>
          ) : (
            <Button
              type="button"
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              onClick={handleNext}
            >
              Sonraki
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {showExitWarning && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-yellow-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-[#1B2A4A]">
                Değişiklikler Kaydedilmedi
              </h3>
            </div>
            <p className="text-gray-600 mb-6">
              Sayfadan çıkmak istediğinize emin misiniz? Kaydedilmemiş
              değişiklikler kaybolacak.
            </p>
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowExitWarning(false)}
              >
                Kal
              </Button>
              <Button
                className="bg-[#E31837] hover:bg-[#C41230]"
                onClick={handleConfirmExit}
              >
                Çık
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
