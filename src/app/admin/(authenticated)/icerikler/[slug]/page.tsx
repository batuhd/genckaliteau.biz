"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { ArrowLeft, Save, FileText, Settings, Globe } from "lucide-react";
import Link from "next/link";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";

interface PageContent {
  id: string;
  page_slug: string;
  title_tr: string;
  title_en: string;
  content_tr: string;
  content_en: string;
  meta_description_tr: string;
  meta_description_en: string;
  is_published: boolean;
}

const pageConfigs: Record<
  string,
  { title_tr: string; title_en: string; description: string }
> = {
  hakkimizda: {
    title_tr: "Hakkımızda",
    title_en: "About Us",
    description: "Kulüp hakkında bilgiler",
  },
  iletisim: {
    title_tr: "İletişim",
    title_en: "Contact",
    description: "İletişim bilgileri ve form",
  },
  footer: {
    title_tr: "Footer",
    title_en: "Footer",
    description: "Sayfa alt bilgisi",
  },
  "gizlilik-politikasi": {
    title_tr: "Gizlilik Politikası",
    title_en: "Privacy Policy",
    description: "Gizlilik politikası sayfası içeriği",
  },
  "kullanim-kosullari": {
    title_tr: "Kullanım Koşulları",
    title_en: "Terms of Use",
    description: "Kullanım koşulları sayfası içeriği",
  },
};

export default function PageContentEdit({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const supabase = createClient();

  const [page, setPage] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lang, setLang] = useState<"tr" | "en">("tr");

  const config = pageConfigs[slug] || {
    title_tr: slug,
    title_en: slug,
    description: "",
  };

  useEffect(() => {
    fetchPage();
  }, [slug]);

  const fetchPage = async () => {
    try {
      const { data, error } = await supabase
        .from("page_contents")
        .select("*")
        .eq("page_slug", slug)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          // Page doesn't exist, create it
          const newPage = {
            page_slug: slug,
            title_tr: config.title_tr,
            title_en: config.title_en,
            content_tr: "",
            content_en: "",
            meta_description_tr: "",
            meta_description_en: "",
            is_published: true,
          };

          const { data: created, error: createError } = await supabase
            .from("page_contents")
            .insert(newPage)
            .select()
            .single();

          if (createError) throw createError;
          setPage(created);
        } else {
          throw error;
        }
      } else {
        setPage(data);
      }
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Sayfa içeriği yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!page) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("page_contents")
        .update({
          title_tr: page.title_tr,
          title_en: page.title_en,
          content_tr: page.content_tr,
          content_en: page.content_en,
          meta_description_tr: page.meta_description_tr,
          meta_description_en: page.meta_description_en,
          is_published: page.is_published,
        })
        .eq("id", page.id);

      if (error) throw error;
      toast.success("Sayfa kaydedildi");
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sayfa içeriği kaydedilirken hata:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E31837]"></div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Sayfa bulunamadı</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/icerikler">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Geri
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[#1B2A4A]">
            {config.title_tr}
          </h1>
          <p className="text-gray-500 text-sm">{config.description}</p>
        </div>
      </div>

      {/* Language Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setLang("tr")}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
            lang === "tr"
              ? "bg-[#E31837] text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200",
          )}
        >
          Türkçe
        </button>
        <button
          onClick={() => setLang("en")}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
            lang === "en"
              ? "bg-[#E31837] text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200",
          )}
        >
          English
        </button>
      </div>

      {/* Page Info Card */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-[#E31837]" />
          <h2 className="text-lg font-semibold text-[#1B2A4A]">
            Sayfa Bilgileri
          </h2>
        </div>
        <div className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sayfa Başlığı ({lang === "tr" ? "TR" : "EN"})
            </label>
            <Input
              type="text"
              value={lang === "tr" ? page.title_tr : page.title_en}
              onChange={(e) =>
                setPage((prev) =>
                  prev
                    ? {
                        ...prev,
                        [lang === "tr" ? "title_tr" : "title_en"]:
                          e.target.value,
                      }
                    : null,
                )
              }
              placeholder={lang === "tr" ? "Sayfa başlığı" : "Page title"}
            />
          </div>

          {/* Meta Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Açıklaması ({lang === "tr" ? "TR" : "EN"})
            </label>
            <Input
              type="text"
              value={
                lang === "tr"
                  ? page.meta_description_tr
                  : page.meta_description_en
              }
              onChange={(e) =>
                setPage((prev) =>
                  prev
                    ? {
                        ...prev,
                        [lang === "tr"
                          ? "meta_description_tr"
                          : "meta_description_en"]: e.target.value,
                      }
                    : null,
                )
              }
              placeholder={lang === "tr" ? "SEO açıklaması" : "SEO description"}
            />
            <p className="text-sm text-gray-500 mt-2">
              💡 Google arama sonuçlarında sayfa başlığınızın altında görünür.
              150-160 karakter önerilir.
            </p>
          </div>
        </div>
      </Card>

      {/* Content Card */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-[#E31837]" />
          <h2 className="text-lg font-semibold text-[#1B2A4A]">İçerik</h2>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            İçerik ({lang === "tr" ? "TR" : "EN"})
          </label>
          <MarkdownEditor
            value={lang === "tr" ? page.content_tr : page.content_en}
            onChange={(value) =>
              setPage((prev) =>
                prev
                  ? {
                      ...prev,
                      [lang === "tr" ? "content_tr" : "content_en"]: value,
                    }
                  : null,
              )
            }
            placeholder={
              lang === "tr"
                ? "Sayfa içeriğini buraya yazın..."
                : "Write page content here..."
            }
            height="400px"
          />
        </div>
      </Card>

      {/* Settings Card */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-[#E31837]" />
          <h2 className="text-lg font-semibold text-[#1B2A4A]">
            Yayın Ayarları
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_published"
            checked={page.is_published}
            onChange={(e) =>
              setPage((prev) =>
                prev
                  ? {
                      ...prev,
                      is_published: e.target.checked,
                    }
                  : null,
              )
            }
            className="w-4 h-4 text-[#E31837] rounded focus:ring-[#E31837]"
          />
          <label
            htmlFor="is_published"
            className="text-sm font-medium text-gray-700"
          >
            Sayfayı yayınla (sitede görünür)
          </label>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <Link href="/admin/icerikler">
          <Button variant="outline">İptal</Button>
        </Link>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-[#E31837] hover:bg-[#C41230]"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Kaydediliyor...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Kaydet
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
