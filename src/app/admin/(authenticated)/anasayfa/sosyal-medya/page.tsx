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
  Instagram,
  Linkedin,
  Facebook,
  Youtube,
  Globe,
  X,
  Save,
  ExternalLink,
} from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";
import type { SocialLink } from "@/types";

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

type Platform = "instagram" | "tiktok" | "linkedin" | "facebook" | "youtube" | "twitter";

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

export default function SosyalMedyaAdminPage() {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingLink, setEditingLink] = useState<SocialLink | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchSocialLinks();
  }, []);

  const fetchSocialLinks = async () => {
    try {
      const { data, error } = await supabase
        .from("social_links")
        .select("*")
        .order("order_index", { ascending: true });

      if (error) throw error;
      setSocialLinks(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Sosyal medya linkleri yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;

    try {
      const linkData = {
        platform: editingLink.platform,
        url: editingLink.url,
        is_active: editingLink.is_active,
        show_on_contact_page: editingLink.show_on_contact_page ?? true,
      };

      if (editingLink.id) {
        const { error } = await supabase
          .from("social_links")
          .update(linkData)
          .eq("id", editingLink.id);

        if (error) throw error;
        toast.success("Sosyal medya linki güncellendi");
      } else {
        const maxOrder = Math.max(...socialLinks.map((s) => s.order_index), -1);
        const { error } = await supabase
          .from("social_links")
          .insert({ ...linkData, order_index: maxOrder + 1 });

        if (error) throw error;
        toast.success("Yeni sosyal medya linki eklendi");
      }

      setIsModalOpen(false);
      setEditingLink(null);
      fetchSocialLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sosyal medya linki kaydedilirken hata:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu sosyal medya linkini silmek istediğinize emin misiniz?"))
      return;

    try {
      const { error } = await supabase.from("social_links").delete().eq("id", id);

      if (error) throw error;
      toast.success("Sosyal medya linki silindi");
      fetchSocialLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Sosyal medya linki silinirken hata:", error);
    }
  };

  const handleToggleActive = async (link: SocialLink) => {
    try {
      const { error } = await supabase
        .from("social_links")
        .update({ is_active: !link.is_active })
        .eq("id", link.id);

      if (error) throw error;
      toast.success(link.is_active ? "Link gizlendi" : "Link aktif edildi");
      fetchSocialLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sosyal medya linki güncellenirken hata:", error);
    }
  };

  const handleToggleContactPage = async (link: SocialLink) => {
    try {
      const { error } = await supabase
        .from("social_links")
        .update({ show_on_contact_page: !(link.show_on_contact_page ?? true) })
        .eq("id", link.id);

      if (error) throw error;
      toast.success(
        link.show_on_contact_page
          ? "Link iletişim sayfasından kaldırıldı"
          : "Link iletişim sayfasına eklendi"
      );
      fetchSocialLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sosyal medya linki güncellenirken hata:", error);
    }
  };

  const handleMoveOrder = async (link: SocialLink, direction: "up" | "down") => {
    const currentIndex = socialLinks.findIndex((l) => l.id === link.id);
    if (
      (direction === "up" && currentIndex === 0) ||
      (direction === "down" && currentIndex === socialLinks.length - 1)
    ) {
      return;
    }

    const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    const swapLink = socialLinks[swapIndex];

    try {
      await Promise.all([
        supabase
          .from("social_links")
          .update({ order_index: swapLink.order_index })
          .eq("id", link.id),
        supabase
          .from("social_links")
          .update({ order_index: link.order_index })
          .eq("id", swapLink.id),
      ]);

      fetchSocialLinks();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sosyal medya linki sıralaması güncellenirken hata:", error);
    }
  };

  const openNewModal = () => {
    setEditingLink({
      id: "",
      platform: "instagram",
      url: "",
      icon: "instagram",
      order_index: 0,
      is_active: true,
      show_on_contact_page: true,
      created_at: "",
      updated_at: "",
    });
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
      {/* Info */}
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          Sosyal medya hesaplarınızı buradan yönetin. &quot;İletişim sayfasında göster&quot; seçeneği ile linklerin iletişim sayfasında görünmesini kontrol edebilirsiniz.
        </p>
      </div>

      {/* Add Button */}
      <div className="flex justify-between items-center">
        <p className="text-gray-500">
          Toplam {socialLinks.length} sosyal medya hesabı
        </p>
        <Button
          onClick={openNewModal}
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Hesap
        </Button>
      </div>

      {/* Social Links List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {socialLinks.map((link, index) => {
          const platform = platformOptions.find(
            (p) => p.value === link.platform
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
                    onClick={() => handleMoveOrder(link, "up")}
                    disabled={index === 0}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMoveOrder(link, "down")}
                    disabled={index === socialLinks.length - 1}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                <button
                  onClick={() => handleToggleActive(link)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                    link.is_active
                      ? "bg-green-50 text-green-600 hover:bg-green-100"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  )}
                >
                  {link.is_active ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Aktif
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Gizli
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleToggleContactPage(link)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                    link.show_on_contact_page !== false
                      ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  )}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {link.show_on_contact_page !== false
                    ? "İletişim'de"
                    : "Sadece Footer"}
                </button>
                <button
                  onClick={() => {
                    setEditingLink(link);
                    setIsModalOpen(true);
                  }}
                  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(link.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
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

      {/* Modal */}
      {isModalOpen && editingLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingLink.id
                  ? "Sosyal Medya Düzenle"
                  : "Yeni Sosyal Medya"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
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
                          setEditingLink({
                            ...editingLink,
                            platform: platform.value,
                          })
                        }
                        className={cn(
                          "p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1",
                          editingLink.platform === platform.value
                            ? "border-[#E31837] bg-[#E31837]/5"
                            : "border-gray-200 hover:border-gray-300"
                        )}
                      >
                        <Icon
                          className={cn(
                            "w-5 h-5",
                            editingLink.platform === platform.value
                              ? "text-[#E31837]"
                              : "text-gray-500"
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
                  value={editingLink.url}
                  onChange={(e) =>
                    setEditingLink({ ...editingLink, url: e.target.value })
                  }
                  placeholder="https://..."
                  required
                />
              </div>
              <div className="space-y-3">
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
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingLink.show_on_contact_page !== false}
                    onChange={(e) =>
                      setEditingLink({
                        ...editingLink,
                        show_on_contact_page: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-[#E31837] rounded"
                  />
                  <span className="text-sm text-gray-700">
                    İletişim sayfasında göster
                  </span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  className="bg-[#E31837] hover:bg-[#C41230]"
                >
                  <Save className="w-4 h-4 mr-2" />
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
