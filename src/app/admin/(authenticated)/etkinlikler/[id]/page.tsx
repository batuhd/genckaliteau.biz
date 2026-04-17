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
  MapPin,
  Calendar,
  Clock,
  Eye,
  Sparkles,
  ExternalLink,
  AlertTriangle,
  FileText,
  Settings,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { getFriendlyErrorMessage } from "@/lib/error-messages";

interface EditEventPageProps {
  params: Promise<{ id: string }>;
}

const steps = [
  { id: 1, title: "Temel Bilgiler", icon: FileText },
  { id: 2, title: "Detaylar", icon: Calendar },
  { id: 3, title: "Ayarlar", icon: Settings },
];

export default function EditEventPage({ params }: EditEventPageProps) {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [eventId, setEventId] = useState<string>("");
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const [showPopupConfirm, setShowPopupConfirm] = useState(false);
  const [existingPopup, setExistingPopup] = useState<{
    id: string;
    title_tr: string;
  } | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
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

  useEffect(() => {
    const fetchParams = async () => {
      const { id } = await params;
      setEventId(id);
      fetchEvent(id);
    };
    fetchParams();
  }, [params]);

  const fetchEvent = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      if (data) {
        const date = new Date(data.event_date);
        const dateStr = date.toISOString().split("T")[0];
        const timeStr = date.toTimeString().slice(0, 5);

        setFormData({
          title_tr: data.title_tr || "",
          title_en: data.title_en || "",
          slug: data.slug || "",
          description_tr: data.description_tr || "",
          description_en: data.description_en || "",
          location: data.location || "",
          event_date: dateStr,
          event_time: timeStr,
          event_end_date: data.event_end_date
            ? new Date(data.event_end_date).toISOString().slice(0, 16)
            : "",
          image_url: data.image_url || "",
          registration_link: data.registration_link || "",
          is_published: data.is_published || false,
          is_popup: data.is_popup || false,
        });
      }
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Etkinlik yükleme hatası:", error);
    } finally {
      setIsFetching(false);
    }
  };

  const checkExistingPopup = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("id, title_tr")
        .eq("is_popup", true)
        .neq("id", eventId)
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
    if (!eventId) return;

    if (formData.is_popup) {
      const existing = await checkExistingPopup();
      if (existing) {
        setExistingPopup(existing);
        setShowPopupConfirm(true);
        return;
      }
    }

    await updateEvent();
  };

  const updateEvent = async (replacePopup: boolean = false) => {
    setIsLoading(true);

    try {
      if (replacePopup && existingPopup) {
        const { error: updateError } = await supabase
          .from("events")
          .update({ is_popup: false })
          .eq("id", existingPopup.id);

        if (updateError) throw updateError;
      }

      let eventDateTime = formData.event_date;
      if (formData.event_date && formData.event_time) {
        eventDateTime = new Date(
          `${formData.event_date}T${formData.event_time}`,
        ).toISOString();
      } else if (formData.event_date) {
        eventDateTime = new Date(formData.event_date).toISOString();
      }

      const { error } = await supabase
        .from("events")
        .update({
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
          updated_at: new Date().toISOString(),
        })
        .eq("id", eventId);

      if (error) throw error;

      toast.success("Etkinlik başarıyla güncellendi");
      router.push("/admin/etkinlikler");
      router.refresh();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Etkinlik güncelleme hatası:", error);
    } finally {
      setIsLoading(false);
      setShowPopupConfirm(false);
      setExistingPopup(null);
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.title_tr.trim()) {
        newErrors.title_tr = "Etkinlik adı (TR) gereklidir";
      }
      if (!formData.slug.trim()) {
        newErrors.slug = "URL slug gereklidir";
      }
    }

    if (step === 2) {
      if (!formData.event_date) {
        newErrors.event_date = "Etkinlik tarihi gereklidir";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    setErrors({});
  };

  const handleExit = () => {
    setShowExitWarning(true);
  };

  const confirmExit = () => {
    router.push("/admin/etkinlikler");
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!eventId) return;

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", eventId);

      if (error) throw error;

      toast.success("Etkinlik silindi");
      router.push("/admin/etkinlikler");
      router.refresh();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Etkinlik silme hatası:", error);
    } finally {
      setIsLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setLang("tr")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            lang === "tr"
              ? "bg-white text-[#E31837] shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          🇹🇷 Türkçe
        </button>
        <button
          type="button"
          onClick={() => setLang("en")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            lang === "en"
              ? "bg-white text-[#E31837] shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          🇬🇧 English
        </button>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Etkinlik Adı {lang === "en" && "(EN)"}{" "}
              <span className="text-red-500">*</span>
            </label>
            <Input
              value={lang === "tr" ? formData.title_tr : formData.title_en}
              onChange={(e) => {
                setFormData({ ...formData, [`title_${lang}`]: e.target.value });
                if (errors.title_tr) setErrors({ ...errors, title_tr: "" });
              }}
              placeholder={
                lang === "tr" ? "Etkinlik adı girin" : "Enter event title"
              }
              className="text-lg"
            />
            {errors.title_tr && lang === "tr" && (
              <p className="mt-1 text-sm text-red-500">{errors.title_tr}</p>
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
                  onChange={(e) => {
                    setFormData({ ...formData, slug: e.target.value });
                    if (errors.slug) setErrors({ ...errors, slug: "" });
                  }}
                  placeholder="ornek-etkinlik"
                  className="flex-1"
                />
              </div>
              {errors.slug && (
                <p className="mt-1 text-sm text-red-500">{errors.slug}</p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Açıklama {lang === "en" && "(EN)"}
            </label>
            <MarkdownEditor
              value={
                lang === "tr"
                  ? formData.description_tr
                  : formData.description_en
              }
              onChange={(value) =>
                setFormData({ ...formData, [`description_${lang}`]: value })
              }
              placeholder={
                lang === "tr"
                  ? "Etkinlik açıklaması..."
                  : "Event description..."
              }
              height="250px"
            />
          </div>
        </div>
      </Card>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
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
              onChange={(e) => {
                setFormData({ ...formData, event_date: e.target.value });
                if (errors.event_date) setErrors({ ...errors, event_date: "" });
              }}
            />
            {errors.event_date && (
              <p className="mt-1 text-sm text-red-500">{errors.event_date}</p>
            )}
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
                setFormData({ ...formData, event_end_date: e.target.value })
              }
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
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                placeholder="Altınbaş Üniversitesi"
              />
            </div>
          </div>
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
              {/* eslint-disable-next-line @next/next/no-img-element */}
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
              setFormData({ ...formData, registration_link: e.target.value })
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
                setFormData({ ...formData, is_published: e.target.checked })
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
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={handleExit}>
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Geri
            </Button>
          </button>
          <div>
            <h1 className="font-heading font-bold text-2xl text-[#1B2A4A]">
              Etkinlik Düzenle
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Etkinliği güncelleyin veya silin
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="text-red-600 border-red-200 hover:bg-red-50"
          onClick={handleDelete}
          disabled={isLoading}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Sil
        </Button>
      </div>

      {/* Stepper */}
      <div className="mb-8">
        <div className="relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 rounded-full" />
          <div
            className="absolute top-1/2 left-0 h-1 bg-[#E31837] -translate-y-1/2 rounded-full transition-all duration-300"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />

          <div className="relative flex justify-between">
            {steps.map((step) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;

              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      isActive
                        ? "bg-[#E31837] border-[#E31837] text-white"
                        : isCompleted
                          ? "bg-[#E31837] border-[#E31837] text-white"
                          : "bg-white border-gray-300 text-gray-400"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`mt-2 text-sm font-medium ${
                      isActive
                        ? "text-[#E31837]"
                        : isCompleted
                          ? "text-gray-700"
                          : "text-gray-400"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
            e.preventDefault();
          }
        }}
      >
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Önceki
          </Button>

          <div className="flex items-center gap-3">
            {currentStep === steps.length ? (
              <Button
                key="submit-btn"
                type="submit"
                className="bg-[#E31837] hover:bg-[#C41230] gap-2"
                isLoading={isLoading}
              >
                <Save className="w-4 h-4" />
                Güncelle
              </Button>
            ) : (
              <Button
                key="next-btn"
                type="button"
                onClick={handleNext}
                className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              >
                Sonraki
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </form>

      {/* Exit Warning Modal */}
      {showExitWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
                <h2 className="text-xl font-bold text-[#1B2A4A]">Çıkış Yap</h2>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600">
                Değişiklikleriniz kaydedilmemiş olabilir. Çıkmak istediğinize
                emin misiniz?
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
                onClick={confirmExit}
              >
                Evet, Çık
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-[#1B2A4A]">
                  Etkinliği Sil
                </h2>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600">
                Bu etkinliği silmek istediğinize emin misiniz? Bu işlem geri
                alınamaz.
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                İptal
              </Button>
              <Button
                type="button"
                className="bg-red-600 hover:bg-red-700"
                onClick={confirmDelete}
                isLoading={isLoading}
              >
                Evet, Sil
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
                onClick={() => updateEvent(true)}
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
