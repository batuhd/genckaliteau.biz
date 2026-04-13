"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Mail,
  Phone,
  MapPin,
  Globe,
  MessageCircle,
  Eye,
  EyeOff,
  Star,
  FileText,
  MapPinIcon,
} from "lucide-react";
import type { ContactInfo, PageContent } from "@/types";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";

type ContactType = "email" | "phone" | "address" | "whatsapp" | "maps";

const typeOptions: {
  value: ContactType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "email", label: "E-posta", icon: Mail },
  { value: "phone", label: "Telefon", icon: Phone },
  { value: "address", label: "Adres", icon: MapPin },
  { value: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { value: "maps", label: "Harita Linki", icon: Globe },
];

const getValueLabel = (type: string) => {
  switch (type) {
    case "email":
      return "E-posta Adresi";
    case "phone":
      return "Telefon Numarası";
    case "address":
      return "Adres";
    case "whatsapp":
      return "WhatsApp Numarası";
    case "maps":
      return "Google Maps Linki";
    default:
      return "Değer";
  }
};

const getPlaceholder = (type: string, lang: "tr" | "en") => {
  switch (type) {
    case "email":
      return "ornek@email.com";
    case "phone":
      return "+90 212 123 45 67";
    case "address":
      return lang === "tr"
        ? "Altınbaş Üniversitesi, Mahmutbey Kampüsü..."
        : "Altinbas University, Mahmutbey Campus...";
    case "whatsapp":
      return "+90 555 123 45 67";
    case "maps":
      return "https://maps.google.com/...";
    default:
      return lang === "tr" ? "Değer girin..." : "Enter value...";
  }
};

export default function ContactInfoAdminPage() {
  const [contacts, setContacts] = useState<ContactInfo[]>([]);
  const [pageContent, setPageContent] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingPage, setSavingPage] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactInfo | null>(
    null,
  );
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"content" | "details">("content");
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch contact info
      const { data: contactData, error: contactError } = await supabase
        .from("contact_info")
        .select(
          "id, type, value_tr, value_en, icon, is_primary, is_active, order_index, created_at, updated_at",
        )
        .order("order_index", { ascending: true });

      if (contactError) throw contactError;
      setContacts(contactData || []);

      // Fetch page content
      const { data: pageData, error: pageError } = await supabase
        .from("page_contents")
        .select(
          "id, page_slug, title_tr, title_en, content_tr, content_en, meta_description_tr, meta_description_en, is_published, created_at, updated_at",
        )
        .eq("page_slug", "iletisim")
        .maybeSingle();

      if (pageError && pageError.code !== "PGRST116") throw pageError;

      if (pageData) {
        setPageContent(pageData);
      } else {
        // Create default page content if not exists
        setPageContent({
          id: "",
          page_slug: "iletisim",
          title_tr: "İletişim",
          title_en: "Contact",
          content_tr:
            "**Bize Ulaşın**\n\nAdres: Altınbaş Üniversitesi, Mahmutbey Yerleşkesi, İstanbul\n\nE-posta: info@altinbasgk.com\n\nSorularınız için bize ulaşabilirsiniz.",
          content_en:
            "**Get in Touch**\n\nAddress: Altinbas University, Mahmutbey Campus, Istanbul\n\nEmail: info@altinbasgk.com\n\nFeel free to contact us with your questions.",
          meta_description_tr: "Altınbaş Genç Kalite Kulübü iletişim bilgileri",
          meta_description_en:
            "Altinbas Young Quality Club contact information",
          is_published: true,
          created_at: "",
          updated_at: "",
        });
      }
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("İletişim verileri yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePageContent = async () => {
    if (!pageContent) return;

    setSavingPage(true);
    try {
      const pageData = {
        page_slug: "iletisim",
        title_tr: pageContent.title_tr,
        title_en: pageContent.title_en,
        content_tr: pageContent.content_tr,
        content_en: pageContent.content_en,
        meta_description_tr: pageContent.meta_description_tr,
        meta_description_en: pageContent.meta_description_en,
        is_published: pageContent.is_published,
      };

      if (pageContent.id) {
        const { error } = await supabase
          .from("page_contents")
          .update(pageData)
          .eq("id", pageContent.id);

        if (error) throw error;
        toast.success("Sayfa içeriği güncellendi");
      } else {
        const { error } = await supabase.from("page_contents").insert(pageData);

        if (error) throw error;
        toast.success("Sayfa içeriği oluşturuldu");
      }

      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sayfa içeriği kaydedilirken hata:", error);
    } finally {
      setSavingPage(false);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContact) return;

    if (!editingContact.value_tr || editingContact.value_tr.trim() === "") {
      toast.error("Türkçe değer alanı zorunludur");
      return;
    }

    try {
      const insertData = {
        type: editingContact.type,
        value_tr: editingContact.value_tr.trim(),
        value_en: editingContact.value_en?.trim() || null,
        is_primary: editingContact.is_primary,
        is_active: editingContact.is_active,
      };

      if (editingContact.id) {
        const { error } = await supabase
          .from("contact_info")
          .update(insertData)
          .eq("id", editingContact.id);

        if (error) throw error;
        toast.success("İletişim bilgisi güncellendi");
      } else {
        const maxOrder = Math.max(...contacts.map((c) => c.order_index), -1);
        const { error } = await supabase.from("contact_info").insert({
          ...insertData,
          order_index: maxOrder + 1,
        });

        if (error) throw error;
        toast.success("Yeni iletişim bilgisi eklendi");
      }

      setShowModal(false);
      setEditingContact(null);
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("İletişim bilgisi kaydedilirken hata:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu iletişim bilgisini silmek istediğinize emin misiniz?"))
      return;

    try {
      await supabase.from("contact_info").delete().eq("id", id);
      toast.success("İletişim bilgisi silindi");
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("İletişim bilgisi silinirken hata:", error);
    }
  };

  const handleToggleActive = async (contact: ContactInfo) => {
    try {
      await supabase
        .from("contact_info")
        .update({ is_active: !contact.is_active })
        .eq("id", contact.id);
      toast.success(
        contact.is_active ? "Bilgi gizlendi" : "Bilgi aktif edildi",
      );
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("İletişim bilgisi güncellenirken hata:", error);
    }
  };

  const handleTogglePrimary = async (contact: ContactInfo) => {
    try {
      if (!contact.is_primary) {
        await supabase
          .from("contact_info")
          .update({ is_primary: false })
          .eq("type", contact.type)
          .neq("id", contact.id);
      }

      await supabase
        .from("contact_info")
        .update({ is_primary: !contact.is_primary })
        .eq("id", contact.id);

      toast.success(
        contact.is_primary
          ? "Birincil işaret kaldırıldı"
          : "Birincil olarak işaretlendi",
      );
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Birincil iletişim bilgisi güncellenirken hata:", error);
    }
  };

  const openNew = () => {
    setEditingContact({
      id: "",
      type: "email",
      value_tr: "",
      value_en: "",
      icon: "mail",
      is_primary: false,
      is_active: true,
      order_index: 0,
      created_at: "",
      updated_at: "",
    });
    setShowModal(true);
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
          <h1 className="text-2xl font-bold text-[#1B2A4A]">
            İletişim Sayfası
          </h1>
          <p className="text-gray-500 mt-1">
            İletişim sayfası içeriğini ve bilgilerini yönetin
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("content")}
          className={cn(
            "flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors border-b-2 -mb-[2px]",
            activeTab === "content"
              ? "border-[#E31837] text-[#E31837]"
              : "border-transparent text-gray-600 hover:text-gray-800",
          )}
        >
          <FileText className="w-4 h-4" />
          Sayfa İçeriği
        </button>
        <button
          onClick={() => setActiveTab("details")}
          className={cn(
            "flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors border-b-2 -mb-[2px]",
            activeTab === "details"
              ? "border-[#E31837] text-[#E31837]"
              : "border-transparent text-gray-600 hover:text-gray-800",
          )}
        >
          <MapPinIcon className="w-4 h-4" />
          İletişim Bilgileri
        </button>
      </div>

      {/* Content Tab */}
      {activeTab === "content" && pageContent && (
        <Card className="p-6">
          {/* Language Toggle */}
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

          <div className="space-y-6">
            <div>
              <h2 className="font-semibold text-[#1B2A4A] mb-4">
                Sayfa Başlığı ve İçerik {lang === "en" && "(EN)"}
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Bu içerik iletişim sayfasının üst kısmında gösterilir (Bize
                Ulaşın bölümü)
              </p>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sayfa Başlığı {lang === "en" && "(EN)"}
              </label>
              <Input
                value={
                  lang === "tr"
                    ? pageContent.title_tr
                    : pageContent.title_en || ""
                }
                onChange={(e) =>
                  setPageContent({
                    ...pageContent,
                    [`title_${lang}`]: e.target.value,
                  })
                }
                placeholder={lang === "tr" ? "İletişim" : "Contact"}
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                İçerik {lang === "en" && "(EN)"} - Markdown desteklidir
              </label>
              <MarkdownEditor
                value={
                  lang === "tr"
                    ? pageContent.content_tr
                    : pageContent.content_en || ""
                }
                onChange={(value) =>
                  setPageContent({ ...pageContent, [`content_${lang}`]: value })
                }
                placeholder={
                  lang === "tr" ? "**Bize Ulaşın**..." : "**Get in Touch**..."
                }
                height="200px"
              />
            </div>

            {/* Meta Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meta Açıklama {lang === "en" && "(EN)"} - SEO için
              </label>
              <Input
                value={
                  lang === "tr"
                    ? pageContent.meta_description_tr || ""
                    : pageContent.meta_description_en || ""
                }
                onChange={(e) =>
                  setPageContent({
                    ...pageContent,
                    [`meta_description_${lang}`]: e.target.value,
                  })
                }
                placeholder={
                  lang === "tr" ? "Sayfa açıklaması..." : "Page description..."
                }
              />
            </div>

            {/* Published Toggle */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_published"
                checked={pageContent.is_published}
                onChange={(e) =>
                  setPageContent({
                    ...pageContent,
                    is_published: e.target.checked,
                  })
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

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t">
              <Button
                onClick={handleSavePageContent}
                disabled={savingPage}
                className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              >
                {savingPage ? (
                  <>
                    <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    İçeriği Kaydet
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Details Tab */}
      {activeTab === "details" && (
        <>
          <div className="flex justify-between items-center">
            <p className="text-gray-500">
              İletişim sayfasındaki bilgi kartlarını yönetin
            </p>
            <Button
              onClick={openNew}
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
            >
              <Plus className="w-4 h-4" />
              Yeni Bilgi
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contacts.map((contact) => {
              const typeOption = typeOptions.find(
                (t) => t.value === contact.type,
              );
              const Icon = typeOption?.icon || Mail;
              return (
                <Card
                  key={contact.id}
                  className={`p-5 ${!contact.is_active ? "opacity-60" : ""}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#E31837]/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-[#E31837]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-[#1B2A4A]">
                          {typeOption?.label}
                        </h3>
                        {contact.is_primary && (
                          <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full flex items-center gap-1">
                            <Star className="w-3 h-3 fill-current" />
                            Birincil
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-900 font-medium truncate">
                        {contact.value_tr}
                      </p>
                      {contact.value_en &&
                        contact.value_en !== contact.value_tr && (
                          <p className="text-xs text-gray-500 truncate">
                            {contact.value_en}
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1 mt-4 pt-4 border-t">
                    <button
                      onClick={() => handleTogglePrimary(contact)}
                      className={cn(
                        "p-2 rounded-lg transition-colors",
                        contact.is_primary
                          ? "text-yellow-600 bg-yellow-50"
                          : "text-gray-400 hover:bg-gray-100",
                      )}
                      title={
                        contact.is_primary
                          ? "Birincil işaretini kaldır"
                          : "Birincil olarak işaretle"
                      }
                    >
                      <Star
                        className={cn(
                          "w-4 h-4",
                          contact.is_primary && "fill-current",
                        )}
                      />
                    </button>
                    <button
                      onClick={() => handleToggleActive(contact)}
                      className={cn(
                        "p-2 rounded-lg transition-colors",
                        contact.is_active
                          ? "text-green-600 hover:bg-green-50"
                          : "text-gray-400 hover:bg-gray-100",
                      )}
                      title={contact.is_active ? "Gizle" : "Aktif Et"}
                    >
                      {contact.is_active ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setEditingContact(contact);
                        setShowModal(true);
                      }}
                      className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(contact.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>

          {contacts.length === 0 && (
            <Card className="p-12 text-center">
              <Mail className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Henüz iletişim bilgisi yok
              </h3>
              <p className="text-gray-500 mb-4">
                İletişim sayfası için bilgiler ekleyin
              </p>
              <Button
                onClick={openNew}
                className="bg-[#E31837] hover:bg-[#C41230]"
              >
                <Plus className="w-4 h-4 mr-2" />
                İlk Bilgiyi Ekle
              </Button>
            </Card>
          )}
        </>
      )}

      {/* Contact Modal */}
      {showModal && editingContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingContact.id
                  ? "İletişim Bilgisi Düzenle"
                  : "Yeni İletişim Bilgisi"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveContact} className="p-6 space-y-4">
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  İletişim Tipi
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {typeOptions.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() =>
                          setEditingContact({
                            ...editingContact,
                            type: type.value,
                          })
                        }
                        className={cn(
                          "p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1",
                          editingContact.type === type.value
                            ? "border-[#E31837] bg-[#E31837]/5"
                            : "border-gray-200 hover:border-gray-300",
                        )}
                      >
                        <Icon
                          className={cn(
                            "w-5 h-5",
                            editingContact.type === type.value
                              ? "text-[#E31837]"
                              : "text-gray-500",
                          )}
                        />
                        <span className="text-xs">{type.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {getValueLabel(editingContact.type)} {lang === "en" && "(EN)"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Input
                  value={
                    lang === "tr"
                      ? editingContact.value_tr
                      : editingContact.value_en || ""
                  }
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      [`value_${lang}`]: e.target.value,
                    })
                  }
                  placeholder={getPlaceholder(editingContact.type, lang)}
                  required
                />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingContact.is_primary}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        is_primary: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-[#E31837] rounded"
                  />
                  <span className="text-sm text-gray-700">
                    Birincil (öncelikli göster)
                  </span>
                </label>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingContact.is_active}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      is_active: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-[#E31837] rounded"
                />
                <span className="text-sm text-gray-700">
                  Aktif (sitede göster)
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  className="bg-[#E31837] hover:bg-[#C41230] gap-2"
                >
                  <Save className="w-4 h-4" />
                  Kaydet
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
