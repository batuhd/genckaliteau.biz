"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Filter,
  Megaphone,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";

interface Announcement {
  id: string;
  title_tr: string;
  slug: string;
  is_published: boolean;
  created_at: string;
  published_at: string | null;
  category: string | null;
  image_url: string | null;
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft"
  >("all");
  const supabase = createClient();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from("announcements")
        .select(
          "id, title_tr, slug, is_published, created_at, published_at, category, image_url",
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      toast.error("Duyurular yüklenirken hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu duyuruyu silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase
        .from("announcements")
        .delete()
        .eq("id", id);
      if (error) throw error;

      setAnnouncements(announcements.filter((a) => a.id !== id));
      toast.success("Duyuru silindi");
    } catch (error) {
      toast.error("Silme işlemi başarısız");
    }
  };

  const filteredAnnouncements = announcements.filter((item) => {
    const matchesSearch =
      item.title_tr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "published" && item.is_published) ||
      (filterStatus === "draft" && !item.is_published);
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: announcements.length,
    published: announcements.filter((a) => a.is_published).length,
    drafts: announcements.filter((a) => !a.is_published).length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E31837]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-[#1B2A4A] to-[#003366] rounded-2xl p-4 md:p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/10 rounded-lg">
                <Megaphone className="w-6 h-6 text-[#E31837]" />
              </div>
              <h1 className="font-heading font-bold text-2xl md:text-3xl">
                Duyurular
              </h1>
            </div>
            <p className="text-white/70 mt-2 max-w-xl text-sm md:text-base">
              Site duyurularını oluşturun, düzenleyin ve yönetin. Yayınlanan
              duyurular anında sitede görünür.
            </p>
          </div>
          <Link href="/admin/duyurular/yeni">
            <Button className="bg-[#E31837] hover:bg-[#C41230] text-white gap-2 shadow-lg w-full md:w-auto">
              <Plus className="w-4 h-4" />
              Yeni Duyuru
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 md:mt-8">
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white/60 text-sm">Toplam Duyuru</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white/60 text-sm">Yayında</p>
            <p className="text-2xl font-bold text-emerald-400">
              {stats.published}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white/60 text-sm">Taslak</p>
            <p className="text-2xl font-bold text-amber-400">{stats.drafts}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Duyuru ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837]"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "published", "draft"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2.5 rounded-xl font-medium transition-all ${
                filterStatus === status
                  ? "bg-[#1B2A4A] text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {status === "all" && "Tümü"}
              {status === "published" && "Yayında"}
              {status === "draft" && "Taslak"}
            </button>
          ))}
        </div>
      </div>

      {/* Announcements Grid */}
      {filteredAnnouncements.length > 0 ? (
        <div className="grid gap-4">
          {filteredAnnouncements.map((item) => (
            <Card
              key={item.id}
              className="p-0 overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 p-4 md:p-6">
                {/* Image */}
                <div className="w-full md:w-24 h-48 md:h-24 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden relative">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.title_tr}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 96px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1B2A4A] to-[#003366]">
                      <Megaphone className="w-8 h-8 text-white/50" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 md:gap-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900">
                        {item.title_tr}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(item.created_at).toLocaleDateString(
                            "tr-TR",
                          )}
                        </span>
                        {item.category && (
                          <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs">
                            {item.category}
                          </span>
                        )}
                        <Badge
                          variant={item.is_published ? "success" : "secondary"}
                          className={`md:hidden ${
                            item.is_published
                              ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                              : "bg-amber-100 text-amber-700 border-amber-200"
                          }`}
                        >
                          {item.is_published ? "Yayında" : "Taslak"}
                        </Badge>
                      </div>
                    </div>
                    <Badge
                      variant={item.is_published ? "success" : "secondary"}
                      className={`hidden md:flex flex-shrink-0 ${
                        item.is_published
                          ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                          : "bg-amber-100 text-amber-700 border-amber-200"
                      }`}
                    >
                      {item.is_published ? (
                        <>
                          <Eye className="w-3 h-3 mr-1" /> Yayında
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3 mr-1" /> Taslak
                        </>
                      )}
                    </Badge>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 pt-2 md:pt-0 border-t md:border-t-0">
                  <Link
                    href={`/duyurular/${item.slug}`}
                    target="_blank"
                    className="flex-1 md:flex-none"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 w-full md:w-auto"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="hidden md:inline">Görüntüle</span>
                    </Button>
                  </Link>
                  <Link
                    href={`/admin/duyurular/${item.id}`}
                    className="flex-1 md:flex-none"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 w-full md:w-auto"
                    >
                      <Pencil className="w-4 h-4" />
                      <span className="hidden md:inline">Düzenle</span>
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <Megaphone className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-lg text-gray-900 mb-2">
            {searchQuery
              ? "Arama sonucu bulunamadı"
              : "Henüz duyuru bulunmuyor"}
          </h3>
          <p className="text-gray-500 mb-6">
            {searchQuery
              ? "Farklı bir arama terimi deneyin"
              : "İlk duyurunuzu oluşturarak başlayın"}
          </p>
          {!searchQuery && (
            <Link href="/admin/duyurular/yeni">
              <Button className="bg-[#E31837] hover:bg-[#C41230] gap-2">
                <Plus className="w-4 h-4" />
                Yeni Duyuru Ekle
              </Button>
            </Link>
          )}
        </Card>
      )}
    </div>
  );
}
