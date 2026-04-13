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
  Image as ImageIcon,
  X,
  Save,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
} from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";

interface Sponsor {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
  order_index: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export default function SponsorlarAdminPage() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchSponsors();
  }, []);

  const fetchSponsors = async () => {
    try {
      const { data, error } = await supabase
        .from("sponsors")
        .select(
          "id, name, logo_url, website_url, order_index, is_active, created_at, updated_at",
        )
        .order("order_index", { ascending: true });

      if (error) throw error;
      setSponsors(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Sponsorlar yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSponsor) return;

    try {
      const sponsorData = {
        name: editingSponsor.name,
        logo_url: editingSponsor.logo_url || null,
        website_url: editingSponsor.website_url || null,
        is_active: editingSponsor.is_active,
      };

      if (editingSponsor.id) {
        const { error } = await supabase
          .from("sponsors")
          .update(sponsorData)
          .eq("id", editingSponsor.id);

        if (error) throw error;
        toast.success("Sponsor güncellendi");
      } else {
        const maxOrder = Math.max(...sponsors.map((s) => s.order_index), -1);
        const { error } = await supabase
          .from("sponsors")
          .insert({ ...sponsorData, order_index: maxOrder + 1 });

        if (error) throw error;
        toast.success("Yeni sponsor eklendi");
      }

      setIsModalOpen(false);
      setEditingSponsor(null);
      fetchSponsors();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sponsor kaydedilirken hata:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu sponsoru silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase.from("sponsors").delete().eq("id", id);

      if (error) throw error;
      toast.success("Sponsor silindi");
      fetchSponsors();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Sponsor silinirken hata:", error);
    }
  };

  const handleToggleActive = async (sponsor: Sponsor) => {
    try {
      const { error } = await supabase
        .from("sponsors")
        .update({ is_active: !sponsor.is_active })
        .eq("id", sponsor.id);

      if (error) throw error;
      toast.success(
        sponsor.is_active ? "Sponsor gizlendi" : "Sponsor aktif edildi",
      );
      fetchSponsors();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sponsor durumu değiştirilirken hata:", error);
    }
  };

  const moveSponsor = async (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === sponsors.length - 1)
    ) {
      return;
    }

    const newIndex = direction === "up" ? index - 1 : index + 1;
    const updatedSponsors = [...sponsors];
    const temp = updatedSponsors[index];
    updatedSponsors[index] = updatedSponsors[newIndex];
    updatedSponsors[newIndex] = temp;

    // Yeni sıralamayı güncelle
    const reorderedSponsors = updatedSponsors.map((s, i) => ({
      ...s,
      order_index: i,
    }));

    setSponsors(reorderedSponsors);

    try {
      // Batch update
      const updates = reorderedSponsors.map((s) => ({
        id: s.id,
        order_index: s.order_index,
      }));

      for (const update of updates) {
        await supabase
          .from("sponsors")
          .update({ order_index: update.order_index })
          .eq("id", update.id);
      }

      toast.success("Sıralama güncellendi");
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Sıralama güncellenirken hata:", error);
      fetchSponsors(); // Hata durumunda yeniden yükle
    }
  };

  const openNewModal = () => {
    setEditingSponsor({
      id: "",
      name: "",
      logo_url: "",
      website_url: "",
      order_index: 0,
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (sponsor: Sponsor) => {
    setEditingSponsor({
      ...sponsor,
      website_url: sponsor.website_url ?? "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSponsor(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1B2A4A]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2A4A]">
            Sponsorlar & İş Birlikleri
          </h1>
          <p className="text-gray-500 mt-1">
            Anasayfada gösterilen sponsor ve iş birliği yapılan kurumların
            logolarını yönetin.
          </p>
        </div>
        <Button onClick={openNewModal} className="gap-2">
          <Plus className="w-4 h-4" />
          Yeni Sponsor
        </Button>
      </div>

      {/* Sponsor List */}
      <Card className="overflow-hidden">
        {sponsors.length === 0 ? (
          <div className="p-12 text-center">
            <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Henüz sponsor eklenmemiş
            </h3>
            <p className="text-gray-500 mb-4">
              Anasayfada gösterilecek sponsorları eklemek için Yeni Sponsor
              butonuna tıklayın.
            </p>
            <Button onClick={openNewModal} variant="outline" className="gap-2">
              <Plus className="w-4 h-4" />
              İlk Sponsoru Ekle
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sponsors.map((sponsor, index) => (
              <div
                key={sponsor.id}
                className={cn(
                  "p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors",
                  !sponsor.is_active && "opacity-60",
                )}
              >
                {/* Sıra Numarası */}
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => moveSponsor(index, "up")}
                    disabled={index === 0}
                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  </button>
                  <span className="text-xs text-gray-400 text-center">
                    {index + 1}
                  </span>
                  <button
                    onClick={() => moveSponsor(index, "down")}
                    disabled={index === sponsors.length - 1}
                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </button>
                </div>

                {/* Logo */}
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {sponsor.logo_url ? (
                    <img
                      src={sponsor.logo_url}
                      alt={sponsor.name}
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-gray-400" />
                  )}
                </div>

                {/* Bilgiler */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900 truncate">
                      {sponsor.name}
                    </h3>
                    {!sponsor.is_active && (
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                        Gizli
                      </span>
                    )}
                  </div>
                  {sponsor.website_url && (
                    <a
                      href={sponsor.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-1"
                    >
                      {sponsor.website_url
                        .replace(/^https?:\/\//, "")
                        .replace(/\/$/, "")}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {/* Aksiyonlar */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(sponsor)}
                    className={cn(
                      "p-2 rounded-lg transition-colors",
                      sponsor.is_active
                        ? "text-green-600 hover:bg-green-50"
                        : "text-gray-400 hover:bg-gray-100",
                    )}
                    title={sponsor.is_active ? "Gizle" : "Aktif Et"}
                  >
                    {sponsor.is_active ? (
                      <Eye className="w-5 h-5" />
                    ) : (
                      <EyeOff className="w-5 h-5" />
                    )}
                  </button>

                  <button
                    onClick={() => openEditModal(sponsor)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Düzenle"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => handleDelete(sponsor.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal */}
      {isModalOpen && editingSponsor && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <Card className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl overflow-hidden">
            {/* Sticky Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white sticky top-0 z-10">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingSponsor.id ? "Sponsor Düzenle" : "Yeni Sponsor"}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <form onSubmit={handleSave} className="space-y-6">
                {/* Kurum Bilgileri */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
                    Kurum Bilgileri
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kurum Adı <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        value={editingSponsor.name}
                        onChange={(e) =>
                          setEditingSponsor({
                            ...editingSponsor,
                            name: e.target.value,
                          })
                        }
                        placeholder="örn: Altınbaş Üniversitesi"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Website URL
                      </label>
                      <Input
                        type="url"
                        value={editingSponsor.website_url ?? ""}
                        onChange={(e) =>
                          setEditingSponsor({
                            ...editingSponsor,
                            website_url: e.target.value,
                          })
                        }
                        placeholder="https://www.ornek.com"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Tıklandığında açılacak website adresi (opsiyonel).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Logo Ayarları */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
                    Logo Ayarları
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Logo URL <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="url"
                        value={editingSponsor.logo_url}
                        onChange={(e) =>
                          setEditingSponsor({
                            ...editingSponsor,
                            logo_url: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        required
                      />
                      <p className="text-xs text-amber-600 mt-1">
                        💡 Önerilen boyut: 200x80px, şeffaf arka planlı PNG veya
                        SVG
                      </p>
                    </div>

                    {/* Önizleme */}
                    {editingSponsor.logo_url && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Logo Önizleme
                        </label>
                        <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                          <img
                            src={editingSponsor.logo_url}
                            alt="Önizleme"
                            className="w-full h-full object-contain p-4"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display =
                                "none";
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Görünürlük */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
                    Görünürlük
                  </h3>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={editingSponsor.is_active}
                      onChange={(e) =>
                        setEditingSponsor({
                          ...editingSponsor,
                          is_active: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded border-gray-300 text-[#1B2A4A] focus:ring-[#1B2A4A]"
                    />
                    <label
                      htmlFor="is_active"
                      className="text-sm text-gray-700"
                    >
                      Anasayfada göster
                    </label>
                  </div>
                </div>
              </form>
            </div>

            {/* Sticky Footer */}
            <div className="flex gap-3 p-6 border-t border-gray-100 bg-white sticky bottom-0">
              <Button
                type="button"
                variant="outline"
                onClick={closeModal}
                className="flex-1"
              >
                İptal
              </Button>
              <Button onClick={handleSave} className="flex-1 gap-2">
                <Save className="w-4 h-4" />
                Kaydet
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
