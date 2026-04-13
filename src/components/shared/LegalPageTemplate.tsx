"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/context/language-context";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import type { LucideIcon } from "lucide-react";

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
  updated_at: string;
}

interface LegalPageTemplateProps {
  pageSlug: string;
  icon: LucideIcon;
  fallbackTitle: {
    tr: string;
    en: string;
  };
}

export function LegalPageTemplate({
  pageSlug,
  icon: Icon,
  fallbackTitle,
}: LegalPageTemplateProps) {
  const { lang } = useLanguage();
  const supabase = createClient();
  const [page, setPage] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPage();
  }, [pageSlug]);

  const fetchPage = async () => {
    try {
      const { data, error } = await supabase
        .from("page_contents")
        .select("*")
        .eq("page_slug", pageSlug)
        .single();

      if (error) throw error;
      setPage(data);
    } catch (error) {
      console.error("Sayfa içeriği yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] pt-20">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E31837]"></div>
          </div>
        </div>
      </div>
    );
  }

  const title =
    lang === "tr"
      ? page?.title_tr || fallbackTitle.tr
      : page?.title_en || fallbackTitle.en;

  const content =
    lang === "tr"
      ? page?.content_tr || ""
      : page?.content_en || page?.content_tr || "";

  const isEmpty = !content || !page?.is_published;

  return (
    <div className="min-h-screen bg-[#F7F9FC] pt-20">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#1B2A4A] via-[#003366] to-[#1B2A4A] py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 mb-6"
          >
            <Icon className="w-8 h-8 text-[#E31837]" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-heading font-bold text-3xl md:text-4xl lg:text-5xl text-white mb-4"
          >
            {title}
          </motion.h1>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-sm p-8 md:p-12"
          >
            {isEmpty ? (
              <div className="text-center py-12">
                <Icon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {lang === "tr"
                    ? "İçerik hazırlanıyor"
                    : "Content coming soon"}
                </h2>
                <p className="text-gray-500">
                  {lang === "tr"
                    ? "Bu sayfa şu anda güncelleniyor. Lütfen daha sonra tekrar kontrol edin."
                    : "This page is currently being updated. Please check back later."}
                </p>
              </div>
            ) : (
              <>
                <div className="markdown-content">
                  <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
                    {content}
                  </ReactMarkdown>
                </div>

                {/* Last Updated */}
                {page?.updated_at && (
                  <div className="mt-12 pt-6 border-t border-gray-100">
                    <p className="text-sm text-gray-500">
                      {lang === "tr" ? "Son güncelleme: " : "Last updated: "}
                      {new Date(page.updated_at).toLocaleDateString(
                        lang === "tr" ? "tr-TR" : "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </p>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
