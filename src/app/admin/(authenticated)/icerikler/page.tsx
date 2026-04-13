"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { FileText, Edit, Globe } from "lucide-react";

interface PageContent {
  id: string;
  page_slug: string;
  title_tr: string;
  title_en: string;
  is_published: boolean;
}

const availablePages = [
  {
    slug: "hakkimizda",
    label_tr: "Hakkımızda",
    label_en: "About Us",
    description: "Kulüp hakkında sayfası",
  },
  {
    slug: "iletisim",
    label_tr: "İletişim",
    label_en: "Contact",
    description: "İletişim bilgileri ve form",
  },
  {
    slug: "footer",
    label_tr: "Footer",
    label_en: "Footer",
    description: "Sayfa alt bilgisi",
  },
];

export default function PageContentAdminPage() {
  const [pages, setPages] = useState<PageContent[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const { data, error } = await supabase
        .from("page_contents")
        .select("id, page_slug, title_tr, title_en, is_published")
        .in(
          "page_slug",
          availablePages.map((p) => p.slug),
        )
        .order("page_slug");

      if (error) throw error;

      // Eksik sayfaları oluştur
      const existingSlugs = (data || []).map((p) => p.page_slug);
      const missingPages = availablePages.filter(
        (p) => !existingSlugs.includes(p.slug),
      );

      if (missingPages.length > 0) {
        const newPages = missingPages.map((p) => ({
          page_slug: p.slug,
          title_tr: p.label_tr,
          title_en: p.label_en,
          content_tr: "",
          content_en: "",
          is_published: true,
        }));

        await supabase.from("page_contents").insert(newPages);

        // Tekrar çek
        const { data: newData } = await supabase
          .from("page_contents")
          .select("id, page_slug, title_tr, title_en, is_published")
          .in(
            "page_slug",
            availablePages.map((p) => p.slug),
          )
          .order("page_slug");

        setPages(newData || []);
      } else {
        setPages(data || []);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Sayfalar yüklenirken hata";
      toast.error("Sayfalar yüklenirken hata: " + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getPageConfig = (slug: string) =>
    availablePages.find((p) => p.slug === slug);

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
      <div>
        <h1 className="text-2xl font-bold text-[#1B2A4A]">Sayfa İçerikleri</h1>
        <p className="text-gray-500 mt-1">
          Sabit sayfaların içeriklerini düzenleyin
        </p>
      </div>

      {/* Pages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pages.map((page) => {
          const config = getPageConfig(page.page_slug);
          return (
            <Card
              key={page.id}
              className="p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-5 h-5 text-[#E31837]" />
                    <h3 className="font-semibold text-[#1B2A4A]">
                      {config?.label_tr || page.title_tr}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-500 mb-1">
                    {config?.description}
                  </p>
                  <p className="text-xs text-gray-400">/{page.page_slug}</p>
                  <div className="mt-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        page.is_published
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {page.is_published ? "Yayında" : "Taslak"}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/admin/icerikler/${page.page_slug}`}
                  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                  title="Düzenle"
                >
                  <Edit className="w-5 h-5" />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {pages.length === 0 && (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Henüz sayfa bulunmuyor</p>
        </Card>
      )}
    </div>
  );
}
