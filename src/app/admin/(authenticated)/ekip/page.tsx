"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  Plus,
  Trash2,
  Edit2,
  Linkedin,
  Instagram,
  Github,
  Globe,
  Image as ImageIcon,
  X,
  Save,
  ChevronUp,
  ChevronDown,
  GripVertical,
  User,
  Share2,
} from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/error-messages";

interface TeamMember {
  id: string;
  name: string;
  role_tr: string;
  role_en: string | null;
  image_url: string | null;
  social_linkedin: string | null;
  social_instagram: string | null;
  social_github: string | null;
  social_website: string | null;
  sort_order: number;
  created_at?: string;
}

type Language = "tr" | "en";

export default function EkipAdminPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [roleLang, setRoleLang] = useState<Language>("tr");
  const supabase = createClient();

  useEffect(() => {
    fetchMembers();
  }, []);

  /**
   * Ekip üyelerini veritabanından getirir
   */
  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from("team_members")
        .select(
          "id, name, role_tr, role_en, image_url, social_linkedin, social_instagram, social_github, social_website, sort_order, created_at",
        )
        .order("sort_order", { ascending: true });

      if (error) throw error;
      setMembers(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Ekip üyeleri yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Ekip üyesini kaydeder (yeni ekleme veya güncelleme)
   */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    try {
      // Boş string'leri null'a çevir (DB constraint için)
      const memberData = {
        name: editingMember.name,
        role_tr: editingMember.role_tr,
        role_en: editingMember.role_en || null,
        image_url: editingMember.image_url || null,
        social_linkedin: editingMember.social_linkedin || null,
        social_instagram: editingMember.social_instagram || null,
        social_github: editingMember.social_github || null,
        social_website: editingMember.social_website || null,
      };

      if (editingMember.id) {
        const { error } = await supabase
          .from("team_members")
          .update(memberData)
          .eq("id", editingMember.id);

        if (error) throw error;
        toast.success("Ekip üyesi güncellendi");
      } else {
        const maxOrder = Math.max(...members.map((m) => m.sort_order), -1);
        const { error } = await supabase
          .from("team_members")
          .insert({ ...memberData, sort_order: maxOrder + 1 });

        if (error) throw error;
        toast.success("Yeni ekip üyesi eklendi");
      }

      setIsModalOpen(false);
      setEditingMember(null);
      fetchMembers();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Ekip üyesi kaydedilirken hata:", error);
    }
  };

  /**
   * Ekip üyesini siler
   */
  const handleDelete = async (id: string) => {
    if (!confirm("Bu ekip üyesini silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase
        .from("team_members")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Ekip üyesi silindi");
      fetchMembers();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Ekip üyesi silinirken hata:", error);
    }
  };

  /**
   * Yeni ekip üyesi ekleme modalını açar
   */
  const openNewModal = () => {
    setEditingMember({
      id: "",
      name: "",
      role_tr: "",
      role_en: "",
      image_url: "",
      social_linkedin: "",
      social_instagram: "",
      social_github: "",
      social_website: "",
      sort_order: 0,
    });
    setRoleLang("tr");
    setIsModalOpen(true);
  };

  /**
   * Ekip üyesi düzenleme modalını açar
   */
  const openEditModal = (member: TeamMember) => {
    setEditingMember({ ...member });
    setRoleLang("tr");
    setIsModalOpen(true);
  };

  /**
   * Ekip üyesini yukarı taşır
   */
  const handleMoveUp = async (index: number) => {
    if (index === 0) return;

    try {
      const currentMember = members[index];
      const previousMember = members[index - 1];

      const { error: error1 } = await supabase
        .from("team_members")
        .update({ sort_order: previousMember.sort_order })
        .eq("id", currentMember.id);

      if (error1) throw error1;

      const { error: error2 } = await supabase
        .from("team_members")
        .update({ sort_order: currentMember.sort_order })
        .eq("id", previousMember.id);

      if (error2) throw error2;

      toast.success("Sıralama güncellendi");
      fetchMembers();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "update");
      toast.error(message);
      console.error("Sıralama güncellenirken hata:", error);
    }
  };

  /**
   * Ekip üyesini aşağı taşır
   */
  const handleMoveDown = async (index: number) => {
    if (index === members.length - 1) return;

    try {
      const currentMember = members[index];
      const nextMember = members[index + 1];

      const { error: error1 } = await supabase
        .from("team_members")
        .update({ sort_order: nextMember.sort_order })
        .eq("id", currentMember.id);

      if (error1) throw error1;

      const { error: error2 } = await supabase
        .from("team_members")
        .update({ sort_order: currentMember.sort_order })
        .eq("id", nextMember.id);

      if (error2) throw error2;

      toast.success("Sıralama güncellendi");
      fetchMembers();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "update");
      toast.error(message);
      console.error("Sıralama güncellenirken hata:", error);
    }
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
          <h1 className="text-2xl font-bold text-[#1B2A4A]">Ekip Yönetimi</h1>
          <p className="text-gray-500 mt-1">
            Yönetim kurulu ve ekip üyelerini yönetin
          </p>
        </div>
        <Button
          onClick={openNewModal}
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Üye
        </Button>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member, index) => (
          <Card
            key={member.id}
            className="p-6 group hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start gap-4">
              {/* Photo */}
              <div className="w-20 h-20 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
                {member.image_url ? (
                  <img
                    src={member.image_url}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-[#1B2A4A] truncate">
                  {member.name}
                </h3>
                <p className="text-sm text-gray-500">{member.role_tr}</p>
                {member.role_en && (
                  <p className="text-xs text-gray-400">{member.role_en}</p>
                )}

                {/* Social Links */}
                <div className="flex items-center gap-2 mt-3">
                  {member.social_linkedin && (
                    <a
                      href={member.social_linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-full bg-[#0077b5]/10 flex items-center justify-center text-[#0077b5] hover:bg-[#0077b5] hover:text-white transition-colors"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                  {member.social_instagram && (
                    <a
                      href={member.social_instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-full bg-[#E4405F]/10 flex items-center justify-center text-[#E4405F] hover:bg-[#E4405F] hover:text-white transition-colors"
                    >
                      <Instagram className="w-4 h-4" />
                    </a>
                  )}
                  {member.social_github && (
                    <a
                      href={member.social_github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-full bg-gray-800/10 flex items-center justify-center text-gray-800 hover:bg-gray-800 hover:text-white transition-colors"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  {member.social_website && (
                    <a
                      href={member.social_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 hover:bg-blue-500 hover:text-white transition-colors"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-1">
                {/* Sıralama Butonları */}
                <button
                  onClick={() => handleMoveUp(index)}
                  disabled={index === 0}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    index === 0
                      ? "text-gray-300 cursor-not-allowed"
                      : "text-gray-600 hover:bg-gray-100",
                  )}
                  title="Yukarı Taşı"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <div className="flex items-center justify-center py-1">
                  <GripVertical className="w-4 h-4 text-gray-300" />
                </div>
                <button
                  onClick={() => handleMoveDown(index)}
                  disabled={index === members.length - 1}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    index === members.length - 1
                      ? "text-gray-300 cursor-not-allowed"
                      : "text-gray-600 hover:bg-gray-100",
                  )}
                  title="Aşağı Taşı"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>

                <div className="border-t my-1"></div>

                <button
                  onClick={() => openEditModal(member)}
                  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                  title="Düzenle"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(member.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {members.length === 0 && (
        <Card className="p-12 text-center">
          <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Henüz ekip üyesi yok
          </h3>
          <p className="text-gray-500 mb-4">
            Yönetim kurulu üyelerini eklemeye başlayın
          </p>
          <Button
            onClick={openNewModal}
            className="bg-[#E31837] hover:bg-[#C41230]"
          >
            <Plus className="w-4 h-4 mr-2" />
            İlk Üyeyi Ekle
          </Button>
        </Card>
      )}

      {/* Modal */}
      {isModalOpen && editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1B2A4A]">
                {editingMember.id ? "Ekip Üyesi Düzenle" : "Yeni Ekip Üyesi"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6">
              {/* Kişisel Bilgiler Bölümü */}
              <Card className="p-6">
                <h3 className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100 font-medium text-gray-900">
                  <User className="w-5 h-5 text-[#E31837]" />
                  Kişisel Bilgiler
                </h3>

                <div className="space-y-4">
                  {/* Photo URL */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fotoğraf URL
                    </label>
                    <Input
                      type="url"
                      value={editingMember.image_url ?? ""}
                      onChange={(e) =>
                        setEditingMember({
                          ...editingMember,
                          image_url: e.target.value,
                        })
                      }
                      placeholder="https://i.ibb.co/xxxxx/image.jpg"
                    />
                    <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-700 flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      <strong>imgbb.co</strong>&apos;ya yükleyip linki
                      yapıştırabilirsiniz
                    </div>
                    {editingMember.image_url && (
                      <div className="mt-2 w-20 h-20 rounded-full bg-gray-100 overflow-hidden">
                        <img
                          src={editingMember.image_url}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      İsim Soyisim <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="text"
                      value={editingMember.name}
                      onChange={(e) =>
                        setEditingMember({
                          ...editingMember,
                          name: e.target.value,
                        })
                      }
                      placeholder="Ahmet Yılmaz"
                      required
                    />
                  </div>

                  {/* Role with Language Toggle */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Görev <span className="text-red-500">*</span>
                      </label>
                      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => setRoleLang("tr")}
                          className={cn(
                            "px-3 py-1 rounded-md text-sm font-medium transition-all",
                            roleLang === "tr"
                              ? "bg-white text-gray-900 shadow-sm"
                              : "text-gray-500 hover:text-gray-700",
                          )}
                        >
                          🇹🇷 Türkçe
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoleLang("en")}
                          className={cn(
                            "px-3 py-1 rounded-md text-sm font-medium transition-all",
                            roleLang === "en"
                              ? "bg-white text-gray-900 shadow-sm"
                              : "text-gray-500 hover:text-gray-700",
                          )}
                        >
                          🇬🇧 English
                        </button>
                      </div>
                    </div>
                    <Input
                      type="text"
                      value={
                        roleLang === "tr"
                          ? editingMember.role_tr
                          : (editingMember.role_en ?? "")
                      }
                      onChange={(e) =>
                        setEditingMember({
                          ...editingMember,
                          [roleLang === "tr" ? "role_tr" : "role_en"]:
                            e.target.value,
                        })
                      }
                      placeholder={roleLang === "tr" ? "Başkan" : "President"}
                      required={roleLang === "tr"}
                    />
                  </div>
                </div>
              </Card>

              {/* Sosyal Medya Bölümü - Collapsible */}
              <details className="group">
                <summary className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100 font-medium text-gray-900 cursor-pointer list-none hover:text-[#E31837] transition-colors">
                  <Share2 className="w-5 h-5 text-[#E31837]" />
                  Sosyal Medya
                  <span className="ml-auto text-gray-400 group-open:rotate-180 transition-transform">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>

                <Card className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <Linkedin className="w-4 h-4" />
                        LinkedIn
                      </label>
                      <Input
                        type="url"
                        value={editingMember.social_linkedin ?? ""}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            social_linkedin: e.target.value,
                          })
                        }
                        placeholder="https://linkedin.com/in/username"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <Instagram className="w-4 h-4" />
                        Instagram
                      </label>
                      <Input
                        type="url"
                        value={editingMember.social_instagram ?? ""}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            social_instagram: e.target.value,
                          })
                        }
                        placeholder="https://instagram.com/username"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <Github className="w-4 h-4" />
                        GitHub
                      </label>
                      <Input
                        type="url"
                        value={editingMember.social_github ?? ""}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            social_github: e.target.value,
                          })
                        }
                        placeholder="https://github.com/username"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Web Sitesi
                      </label>
                      <Input
                        type="url"
                        value={editingMember.social_website ?? ""}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            social_website: e.target.value,
                          })
                        }
                        placeholder="https://websiteniz.com"
                      />
                    </div>
                  </div>
                </Card>
              </details>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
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
                >
                  <Save className="w-4 h-4" />
                  {editingMember.id ? "Güncelle" : "Ekle"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
