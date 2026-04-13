"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  HelpCircle,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Eye,
  EyeOff,
} from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";
import type { FAQ } from "@/types";

export default function FAQAdminPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const supabase = createClient();

  useEffect(() => {
    fetchFAQs();
  }, []);

  const fetchFAQs = async () => {
    try {
      const { data, error } = await supabase
        .from("faqs")
        .select(
          "id, question_tr, question_en, answer_tr, answer_en, sort_order, is_active, created_at, updated_at",
        )
        .order("sort_order", { ascending: true });

      if (error) throw error;
      setFaqs(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("SSS yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFAQ) return;

    try {
      const faqData = {
        question_tr: editingFAQ.question_tr,
        question_en: editingFAQ.question_en || null,
        answer_tr: editingFAQ.answer_tr,
        answer_en: editingFAQ.answer_en || null,
        is_active: editingFAQ.is_active,
      };

      if (editingFAQ.id) {
        const { error } = await supabase
          .from("faqs")
          .update(faqData)
          .eq("id", editingFAQ.id);

        if (error) throw error;
        toast.success("Soru güncellendi");
      } else {
        const maxOrder = Math.max(...faqs.map((f) => f.sort_order), -1);
        const { error } = await supabase
          .from("faqs")
          .insert({ ...faqData, sort_order: maxOrder + 1 });

        if (error) throw error;
        toast.success("Yeni soru eklendi");
      }

      setIsModalOpen(false);
      setEditingFAQ(null);
      fetchFAQs();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("SSS kaydedilirken hata:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu soruyu silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase.from("faqs").delete().eq("id", id);
      if (error) throw error;
      toast.success("Soru silindi");
      fetchFAQs();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("SSS silinirken hata:", error);
    }
  };

  const handleToggleActive = async (faq: FAQ) => {
    try {
      const { error } = await supabase
        .from("faqs")
        .update({ is_active: !faq.is_active })
        .eq("id", faq.id);

      if (error) throw error;
      toast.success(faq.is_active ? "Soru gizlendi" : "Soru aktif edildi");
      fetchFAQs();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "update");
      toast.error(message);
      console.error("SSS güncellenirken hata:", error);
    }
  };

  const handleMoveUp = async (index: number) => {
    if (index === 0) return;

    try {
      const currentFAQ = faqs[index];
      const previousFAQ = faqs[index - 1];

      const { error: error1 } = await supabase
        .from("faqs")
        .update({ sort_order: previousFAQ.sort_order })
        .eq("id", currentFAQ.id);

      if (error1) throw error1;

      const { error: error2 } = await supabase
        .from("faqs")
        .update({ sort_order: currentFAQ.sort_order })
        .eq("id", previousFAQ.id);

      if (error2) throw error2;

      toast.success("Sıralama güncellendi");
      fetchFAQs();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "update");
      toast.error(message);
      console.error("Sıralama güncellenirken hata:", error);
    }
  };

  const handleMoveDown = async (index: number) => {
    if (index === faqs.length - 1) return;

    try {
      const currentFAQ = faqs[index];
      const nextFAQ = faqs[index + 1];

      const { error: error1 } = await supabase
        .from("faqs")
        .update({ sort_order: nextFAQ.sort_order })
        .eq("id", currentFAQ.id);

      if (error1) throw error1;

      const { error: error2 } = await supabase
        .from("faqs")
        .update({ sort_order: currentFAQ.sort_order })
        .eq("id", nextFAQ.id);

      if (error2) throw error2;

      toast.success("Sıralama güncellendi");
      fetchFAQs();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "update");
      toast.error(message);
      console.error("Sıralama güncellenirken hata:", error);
    }
  };

  const openNewModal = () => {
    setEditingFAQ({
      id: "",
      question_tr: "",
      question_en: "",
      answer_tr: "",
      answer_en: "",
      sort_order: 0,
      is_active: true,
      created_at: "",
      updated_at: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (faq: FAQ) => {
    setEditingFAQ({ ...faq });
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
          <h1 className="text-2xl font-bold text-[#1B2A4A]">SSS Yönetimi</h1>
          <p className="text-gray-500 mt-1">Sıkça sorulan soruları yönetin</p>
        </div>
        <Button
          onClick={openNewModal}
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Soru
        </Button>
      </div>

      {/* FAQ List */}
      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <Card
            key={faq.id}
            className={cn("p-4", !faq.is_active && "opacity-60")}
          >
            <div className="flex items-start gap-4">
              {/* Sıralama Kontrolleri */}
              <div className="flex flex-col items-center gap-1 pt-1">
                <button
                  onClick={() => handleMoveUp(index)}
                  disabled={index === 0}
                  className={cn(
                    "p-1 rounded transition-colors",
                    index === 0
                      ? "text-gray-300"
                      : "text-gray-600 hover:bg-gray-100",
                  )}
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <GripVertical className="w-4 h-4 text-gray-300" />
                <button
                  onClick={() => handleMoveDown(index)}
                  disabled={index === faqs.length - 1}
                  className={cn(
                    "p-1 rounded transition-colors",
                    index === faqs.length - 1
                      ? "text-gray-300"
                      : "text-gray-600 hover:bg-gray-100",
                  )}
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-[#1B2A4A]">
                        {faq.question_tr}
                      </h3>
                      {faq.question_en && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                          🇬🇧 EN
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-3">
                      {faq.answer_tr}
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleActive(faq)}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    faq.is_active
                      ? "text-green-600 hover:bg-green-50"
                      : "text-gray-400 hover:bg-gray-100",
                  )}
                  title={faq.is_active ? "Gizle" : "Aktif Et"}
                >
                  {faq.is_active ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => openEditModal(faq)}
                  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(faq.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {faqs.length === 0 && (
        <Card className="p-12 text-center">
          <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Henüz soru yok
          </h3>
          <p className="text-gray-500 mb-4">SSS sayfası için sorular ekleyin</p>
          <Button
            onClick={openNewModal}
            className="bg-[#E31837] hover:bg-[#C41230]"
          >
            <Plus className="w-4 h-4 mr-2" />
            İlk Soruyu Ekle
          </Button>
        </Card>
      )}

      {/* Modal */}
      {isModalOpen && editingFAQ && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Sticky Header */}
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingFAQ.id ? "Soru Düzenle" : "Yeni Soru"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <form
              onSubmit={handleSave}
              className="p-6 space-y-6 overflow-y-auto"
            >
              {/* Language Toggle */}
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

              {/* Question Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🙋 Soru {lang === "en" && "(EN)"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Input
                  value={
                    lang === "tr"
                      ? editingFAQ.question_tr
                      : editingFAQ.question_en || ""
                  }
                  onChange={(e) =>
                    setEditingFAQ({
                      ...editingFAQ,
                      [`question_${lang}`]: e.target.value,
                    })
                  }
                  placeholder={
                    lang === "tr" ? "Soru girin..." : "Enter question..."
                  }
                  required
                />
              </div>

              {/* Answer Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ✍️ Cevap {lang === "en" && "(EN)"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={
                    lang === "tr"
                      ? editingFAQ.answer_tr
                      : editingFAQ.answer_en || ""
                  }
                  onChange={(e) =>
                    setEditingFAQ({
                      ...editingFAQ,
                      [`answer_${lang}`]: e.target.value,
                    })
                  }
                  placeholder={
                    lang === "tr" ? "Cevabı girin..." : "Enter answer..."
                  }
                  required
                  rows={6}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837]"
                />
              </div>

              {/* Active Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingFAQ.is_active}
                  onChange={(e) =>
                    setEditingFAQ({
                      ...editingFAQ,
                      is_active: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-[#E31837] rounded"
                />
                <span className="text-sm text-gray-700">
                  Aktif (sitede göster)
                </span>
              </label>
            </form>

            {/* Sticky Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white z-10">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                İptal
              </Button>
              <Button
                type="submit"
                className="bg-[#E31837] hover:bg-[#C41230] gap-2"
                onClick={handleSave}
              >
                <Save className="w-4 h-4" />
                {editingFAQ.id ? "Güncelle" : "Ekle"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
