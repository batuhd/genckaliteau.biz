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
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Link as LinkIcon,
  X,
  Save,
  Megaphone,
  Calendar,
  Image as ImageIcon,
  Users,
  Home,
  FileText,
  Mail,
  Globe,
  Check,
  HelpCircle,
} from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/error-messages";

type IconType =
  | "announcements"
  | "events"
  | "gallery"
  | "about"
  | "contact"
  | "team"
  | "home"
  | "faq";
type LinkType = "predefined" | "custom";

interface QuickLink {
  id: string;
  title_tr: string;
  title_en: string;
  icon: IconType;
  link: string;
  order_index: number;
  is_active: boolean;
}

interface PredefinedLink {
  value: string;
  title_tr: string;
  title_en: string;
  icon: IconType;
  link: string;
}

const predefinedLinks: PredefinedLink[] = [
  {
    value: "home",
    title_tr: "Ana Sayfa",
    title_en: "Home",
    icon: "home",
    link: "/",
  },
  {
    value: "announcements",
    title_tr: "Duyurular",
    title_en: "Announcements",
    icon: "announcements",
    link: "/duyurular",
  },
  {
    value: "events",
    title_tr: "Etkinlikler",
    title_en: "Events",
    icon: "events",
    link: "/etkinlikler",
  },
  {
    value: "gallery",
    title_tr: "Galeri",
    title_en: "Gallery",
    icon: "gallery",
    link: "/galeri",
  },
  { value: "faq", title_tr: "SSS", title_en: "FAQ", icon: "faq", link: "/sss" },
  {
    value: "team",
    title_tr: "Ekip",
    title_en: "Team",
    icon: "team",
    link: "/hakkimizda#team",
  },
  {
    value: "about",
    title_tr: "Hakkımızda",
    title_en: "About",
    icon: "about",
    link: "/hakkimizda",
  },
  {
    value: "contact",
    title_tr: "İletişim",
    title_en: "Contact",
    icon: "contact",
    link: "/iletisim",
  },
];

const iconOptions: {
  value: IconType;
  label: string;
  icon: React.ElementType;
}[] = [
  { value: "home", label: "Ana Sayfa", icon: Home },
  { value: "announcements", label: "Duyurular", icon: Megaphone },
  { value: "events", label: "Etkinlikler", icon: Calendar },
  { value: "gallery", label: "Galeri", icon: ImageIcon },
  { value: "faq", label: "SSS", icon: HelpCircle },
  { value: "team", label: "Ekip", icon: Users },
  { value: "about", label: "Hakkımızda", icon: FileText },
  { value: "contact", label: "İletişim", icon: Mail },
];

export default function QuickLinksAdminPage() {
  const [links, setLinks] = useState<QuickLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingLink, setEditingLink] = useState<QuickLink | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [linkType, setLinkType] = useState<LinkType>("predefined");
  const [selectedPredefined, setSelectedPredefined] = useState<string>("");
  const supabase = createClient();

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const { data, error } = await supabase
        .from("quick_links")
        .select("*")
        .order("order_index", { ascending: true });

      if (error) throw error;
      setLinks(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Hızlı linkler yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePredefinedSelect = (value: string) => {
    setSelectedPredefined(value);
    const predefined = predefinedLinks.find((p) => p.value === value);
    if (predefined && editingLink) {
      setEditingLink({
        ...editingLink,
        title_tr: predefined.title_tr,
        title_en: predefined.title_en,
        icon: predefined.icon,
        link: predefined.link,
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;

    try {
      const linkData = {
        title_tr: editingLink.title_tr,
        title_en: editingLink.title_en,
        icon: editingLink.icon,
        link: editingLink.link,
        is_active: editingLink.is_active,
      };

      if (editingLink.id) {
        const { error } = await supabase
          .from("quick_links")
          .update(linkData)
          .eq("id", editingLink.id);

        if (error) throw error;
        toast.success("Hızlı link güncellendi");
      } else {
        const maxOrder = Math.max(...links.map((l) => l.order_index), -1);
        const { error } = await supabase
          .from("quick_links")
          .insert({ ...linkData, order_index: maxOrder + 1 });

        if (error) throw error;
        toast.success("Yeni hızlı link eklendi");
      }

      setIsModalOpen(false);
      setEditingLink(null);
      setLinkType("predefined");
      setSelectedPredefined("");
      fetchLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Hızlı link kaydedilirken hata:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu hızlı linki silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase
        .from("quick_links")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Hızlı link silindi");
      fetchLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Hızlı link silinirken hata:", error);
    }
  };

  const handleToggleActive = async (link: QuickLink) => {
    try {
      const { error } = await supabase
        .from("quick_links")
        .update({ is_active: !link.is_active })
        .eq("id", link.id);

      if (error) throw error;
      toast.success(link.is_active ? "Link gizlendi" : "Link aktif edildi");
      fetchLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Hızlı link durumu güncellenirken hata:", error);
    }
  };

  const handleMoveOrder = async (link: QuickLink, direction: "up" | "down") => {
    const currentIndex = links.findIndex((l) => l.id === link.id);
    if (
      (direction === "up" && currentIndex === 0) ||
      (direction === "down" && currentIndex === links.length - 1)
    ) {
      return;
    }

    const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    const swapLink = links[swapIndex];

    try {
      await Promise.all([
        supabase
          .from("quick_links")
          .update({ order_index: swapLink.order_index })
          .eq("id", link.id),
        supabase
          .from("quick_links")
          .update({ order_index: link.order_index })
          .eq("id", swapLink.id),
      ]);

      fetchLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Hızlı link sıralaması güncellenirken hata:", error);
    }
  };

  const openNewModal = () => {
    setLinkType("predefined");
    setSelectedPredefined("");
    setEditingLink({
      id: "",
      title_tr: "",
      title_en: "",
      icon: "home",
      link: "/",
      order_index: 0,
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (link: QuickLink) => {
    // Check if this is a predefined link
    const predefined = predefinedLinks.find((p) => p.link === link.link);
    if (predefined) {
      setLinkType("predefined");
      setSelectedPredefined(predefined.value);
    } else {
      setLinkType("custom");
      setSelectedPredefined("");
    }
    setEditingLink({ ...link });
    setIsModalOpen(true);
  };

  const getIconComponent = (iconName: IconType) => {
    const iconOption = iconOptions.find((opt) => opt.value === iconName);
    return iconOption ? iconOption.icon : LinkIcon;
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
          <h1 className="text-2xl font-bold text-[#1B2A4A]">Hızlı Erişim</h1>
          <p className="text-gray-500 mt-1">
            Anasayfada ve header&apos;da gösterilen hızlı erişim linklerini
            yönetin
          </p>
        </div>
        <Button
          onClick={openNewModal}
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Link
        </Button>
      </div>

      {/* Links List */}
      <div className="space-y-3">
        {links.map((link, index) => {
          const IconComponent = getIconComponent(link.icon);
          const predefined = predefinedLinks.find((p) => p.link === link.link);
          return (
            <Card
              key={link.id}
              className={`p-4 ${!link.is_active ? "opacity-60" : ""}`}
            >
              <div className="flex items-center gap-4">
                {/* Order Controls */}
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => handleMoveOrder(link, "up")}
                    disabled={index === 0}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-center text-gray-500">
                    {index + 1}
                  </span>
                  <button
                    onClick={() => handleMoveOrder(link, "down")}
                    disabled={index === links.length - 1}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-[#E31837]/10 flex items-center justify-center flex-shrink-0">
                  <IconComponent className="w-6 h-6 text-[#E31837]" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-[#1B2A4A] truncate">
                      {link.title_tr}
                    </h3>
                    {predefined && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                        Hazır
                      </span>
                    )}
                    {!predefined && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                        Özel
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 truncate">{link.link}</p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-gray-400">
                    <span>TR: {link.title_tr}</span>
                    {link.title_en && <span>EN: {link.title_en}</span>}
                  </div>
                </div>

                {/* Status Badge */}
                <div className="hidden sm:block">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      link.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {link.is_active ? "Header'da Görünür" : "Gizli"}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(link)}
                    className={`p-2 rounded-lg transition-colors ${
                      link.is_active
                        ? "text-green-600 hover:bg-green-50"
                        : "text-gray-400 hover:bg-gray-100"
                    }`}
                    title={link.is_active ? "Gizle" : "Aktif Et"}
                  >
                    {link.is_active ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => openEditModal(link)}
                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Düzenle"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(link.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          );
        })}

        {links.length === 0 && (
          <Card className="p-12 text-center">
            <LinkIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Henüz hızlı link yok
            </h3>
            <p className="text-gray-500 mb-4">
              Anasayfada ve header&apos;da gösterilecek hızlı erişim linkleri
              ekleyin
            </p>
            <Button
              onClick={openNewModal}
              className="bg-[#E31837] hover:bg-[#C41230]"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Linki Ekle
            </Button>
          </Card>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && editingLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingLink.id ? "Link Düzenle" : "Yeni Link"}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setLinkType("predefined");
                  setSelectedPredefined("");
                }}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6">
              {/* Link Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Link Tipi
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setLinkType("predefined");
                      setSelectedPredefined("");
                    }}
                    className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      linkType === "predefined"
                        ? "border-[#E31837] bg-[#E31837]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Check
                      className={`w-5 h-5 ${linkType === "predefined" ? "text-[#E31837]" : "text-gray-400"}`}
                    />
                    <span className="font-medium text-sm">Hazır Link</span>
                    <span className="text-xs text-gray-500">
                      Mevcut sayfalardan seç
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLinkType("custom");
                      setSelectedPredefined("");
                    }}
                    className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      linkType === "custom"
                        ? "border-[#E31837] bg-[#E31837]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Globe
                      className={`w-5 h-5 ${linkType === "custom" ? "text-[#E31837]" : "text-gray-400"}`}
                    />
                    <span className="font-medium text-sm">Özel Link</span>
                    <span className="text-xs text-gray-500">
                      Kendi linkini oluştur
                    </span>
                  </button>
                </div>
              </div>

              {/* Predefined Links */}
              {linkType === "predefined" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Sayfa Seç <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {predefinedLinks.map((predefined) => {
                      const Icon =
                        iconOptions.find((i) => i.value === predefined.icon)
                          ?.icon || LinkIcon;
                      return (
                        <button
                          key={predefined.value}
                          type="button"
                          onClick={() =>
                            handlePredefinedSelect(predefined.value)
                          }
                          className={`p-3 rounded-lg border-2 transition-all flex items-center gap-3 text-left ${
                            selectedPredefined === predefined.value
                              ? "border-[#E31837] bg-[#E31837]/5"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 ${selectedPredefined === predefined.value ? "text-[#E31837]" : "text-gray-500"}`}
                          />
                          <div className="flex-1">
                            <div className="font-medium text-sm">
                              {predefined.title_tr}
                            </div>
                            <div className="text-xs text-gray-500">
                              {predefined.link}
                            </div>
                          </div>
                          {selectedPredefined === predefined.value && (
                            <Check className="w-4 h-4 text-[#E31837]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Custom Link Fields */}
              {linkType === "custom" && (
                <>
                  {/* Title TR */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Başlık (TR) <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="text"
                      value={editingLink.title_tr}
                      onChange={(e) =>
                        setEditingLink({
                          ...editingLink,
                          title_tr: e.target.value,
                        })
                      }
                      placeholder="Örnek: Blog"
                      required
                    />
                  </div>

                  {/* Title EN */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Başlık (EN)
                    </label>
                    <Input
                      type="text"
                      value={editingLink.title_en}
                      onChange={(e) =>
                        setEditingLink({
                          ...editingLink,
                          title_en: e.target.value,
                        })
                      }
                      placeholder="Example: Blog"
                    />
                  </div>

                  {/* Icon Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      İkon <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {iconOptions.map((option) => {
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              setEditingLink({
                                ...editingLink,
                                icon: option.value,
                              })
                            }
                            className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1 ${
                              editingLink.icon === option.value
                                ? "border-[#E31837] bg-[#E31837]/5"
                                : "border-gray-200 hover:border-gray-300"
                            }`}
                          >
                            <Icon
                              className={`w-5 h-5 ${
                                editingLink.icon === option.value
                                  ? "text-[#E31837]"
                                  : "text-gray-500"
                              }`}
                            />
                            <span className="text-xs text-gray-600">
                              {option.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Link */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Link URL <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="text"
                      value={editingLink.link}
                      onChange={(e) =>
                        setEditingLink({ ...editingLink, link: e.target.value })
                      }
                      placeholder="/blog veya https://ornek.com"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Site içi link: /blog | Dış link: https://ornek.com
                    </p>
                  </div>
                </>
              )}

              {/* Active Toggle */}
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={editingLink.is_active}
                  onChange={(e) =>
                    setEditingLink({
                      ...editingLink,
                      is_active: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-[#E31837] rounded focus:ring-[#E31837]"
                />
                <label
                  htmlFor="is_active"
                  className="text-sm font-medium text-gray-700"
                >
                  Header&apos;da göster (aktif olduğunda header menüsünde
                  görünür)
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false);
                    setLinkType("predefined");
                    setSelectedPredefined("");
                  }}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  className="bg-[#E31837] hover:bg-[#C41230] gap-2"
                  disabled={
                    linkType === "predefined" &&
                    !selectedPredefined &&
                    !editingLink.id
                  }
                >
                  <Save className="w-4 h-4" />
                  {editingLink.id ? "Güncelle" : "Ekle"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
