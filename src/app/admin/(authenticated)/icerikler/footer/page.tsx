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
  Save,
  X,
  Instagram,
  Linkedin,
  Facebook,
  Youtube,
  Globe,
  Mail,
  Phone,
  MapPin,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Layout,
  ExternalLink,
  Link as LinkIcon,
} from "lucide-react";
import type { FooterSettings, SocialLink, FooterLink } from "@/types";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";

// TikTok icon component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    width="20"
    height="20"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

type Platform =
  | "instagram"
  | "tiktok"
  | "linkedin"
  | "facebook"
  | "youtube"
  | "twitter";
type Section = "quick_links" | "legal" | "social";

const platformOptions: {
  value: Platform;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "instagram", label: "Instagram", icon: Instagram },
  { value: "tiktok", label: "TikTok", icon: TikTokIcon },
  { value: "linkedin", label: "LinkedIn", icon: Linkedin },
  { value: "facebook", label: "Facebook", icon: Facebook },
  { value: "youtube", label: "YouTube", icon: Youtube },
  { value: "twitter", label: "Twitter", icon: Globe },
];

const sectionOptions: { value: Section; label: string }[] = [
  { value: "quick_links", label: "Hızlı Linkler" },
  { value: "legal", label: "Yasal" },
  { value: "social", label: "Sosyal Medya" },
];

export default function FooterAdminPage() {
  const [settings, setSettings] = useState<FooterSettings | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [footerLinks, setFooterLinks] = useState<FooterLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"general" | "social" | "links">(
    "general",
  );
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const [editingSocial, setEditingSocial] = useState<SocialLink | null>(null);
  const [editingLink, setEditingLink] = useState<FooterLink | null>(null);
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Footer settings
      const { data: settingsData } = await supabase
        .from("footer_settings")
        .select(
          "id, logo_url, description_tr, description_en, copyright_text_tr, copyright_text_en, show_social_links, show_contact_info, show_recent_news, is_active, created_at, updated_at",
        )
        .eq("is_active", true)
        .single();

      if (settingsData) {
        setSettings(settingsData);
      }

      // Social links
      const { data: socialData } = await supabase
        .from("social_links")
        .select(
          "id, platform, url, icon, order_index, is_active, created_at, updated_at",
        )
        .order("order_index", { ascending: true });
      setSocialLinks(socialData || []);

      // Footer links
      const { data: linksData } = await supabase
        .from("footer_links")
        .select(
          "id, section, title_tr, title_en, url, order_index, is_active, created_at, updated_at",
        )
        .order("order_index", { ascending: true });
      setFooterLinks(linksData || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Footer verileri yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;

    try {
      const { error } = await supabase
        .from("footer_settings")
        .update({
          description_tr: settings.description_tr,
          description_en: settings.description_en,
          copyright_text_tr: settings.copyright_text_tr,
          copyright_text_en: settings.copyright_text_en,
          show_social_links: settings.show_social_links,
          show_contact_info: settings.show_contact_info,
          show_recent_news: settings.show_recent_news,
        })
        .eq("id", settings.id);

      if (error) throw error;
      toast.success("Footer ayarları kaydedildi");
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Footer ayarları kaydedilirken hata:", error);
    }
  };

  const handleSaveSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSocial) return;

    try {
      if (editingSocial.id) {
        await supabase
          .from("social_links")
          .update({
            platform: editingSocial.platform,
            url: editingSocial.url,
            is_active: editingSocial.is_active,
          })
          .eq("id", editingSocial.id);
      } else {
        const maxOrder = Math.max(...socialLinks.map((s) => s.order_index), -1);
        await supabase.from("social_links").insert({
          platform: editingSocial.platform,
          url: editingSocial.url,
          is_active: editingSocial.is_active,
          order_index: maxOrder + 1,
        });
      }

      toast.success("Sosyal medya linki kaydedildi");
      setShowSocialModal(false);
      setEditingSocial(null);
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sosyal medya linki kaydedilirken hata:", error);
    }
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;

    try {
      if (editingLink.id) {
        await supabase
          .from("footer_links")
          .update({
            section: editingLink.section,
            title_tr: editingLink.title_tr,
            title_en: editingLink.title_en,
            url: editingLink.url,
            is_active: editingLink.is_active,
          })
          .eq("id", editingLink.id);
      } else {
        const maxOrder = Math.max(
          ...footerLinks
            .filter((l) => l.section === editingLink.section)
            .map((l) => l.order_index),
          -1,
        );
        await supabase.from("footer_links").insert({
          section: editingLink.section,
          title_tr: editingLink.title_tr,
          title_en: editingLink.title_en,
          url: editingLink.url,
          is_active: editingLink.is_active,
          order_index: maxOrder + 1,
        });
      }

      toast.success("Footer linki kaydedildi");
      setShowLinkModal(false);
      setEditingLink(null);
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Footer linki kaydedilirken hata:", error);
    }
  };

  const handleDeleteSocial = async (id: string) => {
    if (!confirm("Bu sosyal medya linkini silmek istediğinize emin misiniz?"))
      return;

    try {
      await supabase.from("social_links").delete().eq("id", id);
      toast.success("Sosyal medya linki silindi");
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Sosyal medya linki silinirken hata:", error);
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!confirm("Bu linki silmek istediğinize emin misiniz?")) return;

    try {
      await supabase.from("footer_links").delete().eq("id", id);
      toast.success("Link silindi");
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Footer linki silinirken hata:", error);
    }
  };

  const handleToggleSocial = async (link: SocialLink) => {
    try {
      await supabase
        .from("social_links")
        .update({ is_active: !link.is_active })
        .eq("id", link.id);
      toast.success(link.is_active ? "Link gizlendi" : "Link aktif edildi");
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sosyal medya linki güncellenirken hata:", error);
    }
  };

  const handleToggleLink = async (link: FooterLink) => {
    try {
      await supabase
        .from("footer_links")
        .update({ is_active: !link.is_active })
        .eq("id", link.id);
      toast.success(link.is_active ? "Link gizlendi" : "Link aktif edildi");
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Footer linki güncellenirken hata:", error);
    }
  };

  const openNewSocial = () => {
    setEditingSocial({
      id: "",
      platform: "instagram",
      url: "",
      icon: "instagram",
      order_index: 0,
      is_active: true,
      created_at: "",
      updated_at: "",
    });
    setShowSocialModal(true);
  };

  const openNewLink = () => {
    setEditingLink({
      id: "",
      section: "quick_links",
      title_tr: "",
      title_en: "",
      url: "",
      order_index: 0,
      is_active: true,
      created_at: "",
      updated_at: "",
    });
    setShowLinkModal(true);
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
          <h1 className="text-2xl font-bold text-[#1B2A4A]">Footer Yönetimi</h1>
          <p className="text-gray-500 mt-1">
            Footer içeriğini ve linklerini düzenleyin
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {[
          { id: "general", label: "Genel Ayarlar", icon: Layout },
          { id: "social", label: "Sosyal Medya", icon: Instagram },
          { id: "links", label: "Footer Linkleri", icon: LinkIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() =>
                setActiveTab(tab.id as "general" | "social" | "links")
              }
              className={cn(
                "flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors border-b-2 -mb-[2px]",
                activeTab === tab.id
                  ? "border-[#E31837] text-[#E31837]"
                  : "border-transparent text-gray-600 hover:text-gray-800",
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* General Settings Tab */}
      {activeTab === "general" && settings && (
        <Card className="p-6">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-6">
            <p className="text-sm text-blue-800">
              📌 Footer&apos;ın sol sütunundaki açıklama metni ve copyright
              bilgisini buradan düzenleyebilirsiniz.
            </p>
          </div>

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
              <h3 className="font-semibold text-[#1B2A4A] mb-4">
                Footer Açıklaması {lang === "en" && "(EN)"}
              </h3>
              <div>
                <textarea
                  value={
                    lang === "tr"
                      ? settings.description_tr || ""
                      : settings.description_en || ""
                  }
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      [`description_${lang}`]: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837]"
                  rows={3}
                  placeholder={
                    lang === "tr"
                      ? "Türkçe açıklama girin..."
                      : "Enter English description..."
                  }
                />
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold text-[#1B2A4A] mb-4">
                Copyright Metni {lang === "en" && "(EN)"}
              </h3>
              <div>
                <Input
                  value={
                    lang === "tr"
                      ? settings.copyright_text_tr
                      : settings.copyright_text_en
                  }
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      [`copyright_text_${lang}`]: e.target.value,
                    })
                  }
                  placeholder={
                    lang === "tr"
                      ? "Türkçe copyright metni..."
                      : "English copyright text..."
                  }
                />
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold text-[#1B2A4A] mb-4">
                Görünürlük Ayarları
              </h3>
              <div className="space-y-3">
                {[
                  {
                    key: "show_social_links",
                    label: "Sosyal medya ikonlarını göster",
                  },
                  {
                    key: "show_contact_info",
                    label: "İletişim bilgilerini göster",
                  },
                  { key: "show_recent_news", label: "Son duyuruları göster" },
                ].map((option) => (
                  <label
                    key={option.key}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={
                        settings[option.key as keyof FooterSettings] as boolean
                      }
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          [option.key]: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-[#E31837] rounded focus:ring-[#E31837]"
                    />
                    <span className="text-sm text-gray-700">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t">
              <Button
                onClick={handleSaveSettings}
                className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              >
                <Save className="w-4 h-4" />
                Ayarları Kaydet
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Social Links Tab */}
      {activeTab === "social" && (
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              📌 Sosyal medya hesaplarınızın linklerini buradan yönetin. Bu
              linkler footer&apos;da ikonlar olarak görünür.
            </p>
          </div>

          <div className="flex justify-between items-center">
            <p className="text-gray-500">
              Footer&apos;da gösterilecek sosyal medya hesapları
            </p>
            <Button
              onClick={openNewSocial}
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
            >
              <Plus className="w-4 h-4" />
              Yeni Hesap
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {socialLinks.map((link) => {
              const platform = platformOptions.find(
                (p) => p.value === link.platform,
              );
              const Icon = platform?.icon || Globe;
              return (
                <Card
                  key={link.id}
                  className={cn("p-4", !link.is_active && "opacity-60")}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#E31837]/10 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#E31837]" />
                      </div>
                      <div>
                        <h4 className="font-medium text-[#1B2A4A]">
                          {platform?.label}
                        </h4>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline truncate max-w-[150px] block"
                        >
                          {link.url}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleSocial(link)}
                        className={cn(
                          "p-2 rounded-lg transition-colors",
                          link.is_active
                            ? "text-green-600 hover:bg-green-50"
                            : "text-gray-400 hover:bg-gray-100",
                        )}
                      >
                        {link.is_active ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setEditingSocial(link);
                          setShowSocialModal(true);
                        }}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteSocial(link.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {socialLinks.length === 0 && (
            <Card className="p-12 text-center">
              <Instagram className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                Henüz sosyal medya hesabı eklenmemiş
              </p>
            </Card>
          )}
        </div>
      )}

      {/* Footer Links Tab */}
      {activeTab === "links" && (
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              📌 Footer&apos;daki bağlantıları buradan yönetin. &quot;Hızlı
              Linkler&quot; orta sütunda, &quot;Yasal&quot; linkler en sağda
              görünür.
            </p>
          </div>

          <div className="flex justify-between items-center">
            <p className="text-gray-500">
              Footer&apos;daki bağlantıları yönetin
            </p>
            <Button
              onClick={openNewLink}
              className="bg-[#E31837] hover:bg-[#C41230] gap-2"
            >
              <Plus className="w-4 h-4" />
              Yeni Link
            </Button>
          </div>

          {sectionOptions.map((section) => {
            const sectionLinks = footerLinks.filter(
              (l) => l.section === section.value,
            );
            return (
              <Card key={section.value} className="p-4">
                <h3 className="font-semibold text-[#1B2A4A] mb-4 flex items-center gap-2">
                  {section.label}
                  <span className="text-sm text-gray-500">
                    ({sectionLinks.length})
                  </span>
                </h3>
                <div className="space-y-2">
                  {sectionLinks.map((link) => (
                    <div
                      key={link.id}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg bg-gray-50",
                        !link.is_active && "opacity-60",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <ExternalLink className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="font-medium text-[#1B2A4A]">
                            {link.title_tr}
                          </span>
                          <span className="text-gray-400 mx-2">/</span>
                          <span className="text-sm text-gray-500">
                            {link.url}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleLink(link)}
                          className={cn(
                            "p-2 rounded-lg transition-colors",
                            link.is_active
                              ? "text-green-600 hover:bg-green-50"
                              : "text-gray-400 hover:bg-gray-100",
                          )}
                        >
                          {link.is_active ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setEditingLink(link);
                            setShowLinkModal(true);
                          }}
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteLink(link.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {sectionLinks.length === 0 && (
                    <p className="text-sm text-gray-400 italic">
                      Bu bölümde henüz link yok
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Social Modal */}
      {showSocialModal && editingSocial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingSocial.id
                  ? "Sosyal Medya Düzenle"
                  : "Yeni Sosyal Medya"}
              </h2>
              <button
                onClick={() => setShowSocialModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSocial} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Platform
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {platformOptions.map((platform) => {
                    const Icon = platform.icon;
                    return (
                      <button
                        key={platform.value}
                        type="button"
                        onClick={() =>
                          setEditingSocial({
                            ...editingSocial,
                            platform: platform.value,
                          })
                        }
                        className={cn(
                          "p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1",
                          editingSocial.platform === platform.value
                            ? "border-[#E31837] bg-[#E31837]/5"
                            : "border-gray-200 hover:border-gray-300",
                        )}
                      >
                        <Icon
                          className={cn(
                            "w-5 h-5",
                            editingSocial.platform === platform.value
                              ? "text-[#E31837]"
                              : "text-gray-500",
                          )}
                        />
                        <span className="text-xs">{platform.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL
                </label>
                <Input
                  type="url"
                  value={editingSocial.url}
                  onChange={(e) =>
                    setEditingSocial({ ...editingSocial, url: e.target.value })
                  }
                  placeholder="https://..."
                  required
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingSocial.is_active}
                  onChange={(e) =>
                    setEditingSocial({
                      ...editingSocial,
                      is_active: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-[#E31837] rounded"
                />
                <span className="text-sm text-gray-700">Aktif</span>
              </label>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowSocialModal(false)}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  className="bg-[#E31837] hover:bg-[#C41230]"
                >
                  Kaydet
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Link Modal */}
      {showLinkModal && editingLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingLink.id ? "Link Düzenle" : "Yeni Link"}
              </h2>
              <button
                onClick={() => setShowLinkModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveLink} className="p-6 space-y-4">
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
                  Bölüm
                </label>
                <p className="text-xs text-gray-500 mb-2">
                  Hızlı Linkler → Footer&apos;ın ortasındaki bağlantılar
                  <br />
                  Yasal → Gizlilik Politikası, Kullanım Şartları
                </p>
                <select
                  value={editingLink.section}
                  onChange={(e) =>
                    setEditingLink({
                      ...editingLink,
                      section: e.target.value as Section,
                    })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837]"
                >
                  {sectionOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Başlık {lang === "en" && "(EN)"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Input
                  value={
                    lang === "tr"
                      ? editingLink.title_tr
                      : editingLink.title_en || ""
                  }
                  onChange={(e) =>
                    setEditingLink({
                      ...editingLink,
                      [`title_${lang}`]: e.target.value,
                    })
                  }
                  placeholder={
                    lang === "tr" ? "Türkçe başlık..." : "English title..."
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL
                </label>
                <Input
                  value={editingLink.url}
                  onChange={(e) =>
                    setEditingLink({ ...editingLink, url: e.target.value })
                  }
                  placeholder="/sayfa veya https://..."
                  required
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingLink.is_active}
                  onChange={(e) =>
                    setEditingLink({
                      ...editingLink,
                      is_active: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-[#E31837] rounded"
                />
                <span className="text-sm text-gray-700">Aktif</span>
              </label>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowLinkModal(false)}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  className="bg-[#E31837] hover:bg-[#C41230]"
                >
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
