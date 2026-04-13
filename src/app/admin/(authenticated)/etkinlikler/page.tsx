"use client";

import Link from "next/link";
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
  CalendarDays,
  MapPin,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

interface Event {
  id: string;
  title_tr: string;
  slug: string;
  location: string | null;
  event_date: string;
  is_published: boolean;
  is_popup: boolean;
  image_url: string | null;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft" | "popup"
  >("all");
  const supabase = createClient();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select(
          "id, title_tr, slug, location, event_date, is_published, is_popup, image_url",
        )
        .order("event_date", { ascending: false });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Etkinlikler yüklenirken hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu etkinliği silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;

      setEvents(events.filter((e) => e.id !== id));
      toast.success("Etkinlik silindi");
    } catch (error) {
      toast.error("Silme işlemi başarısız");
    }
  };

  const filteredEvents = events.filter((item) => {
    const matchesSearch =
      item.title_tr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.location &&
        item.location.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "published" && item.is_published) ||
      (filterStatus === "draft" && !item.is_published) ||
      (filterStatus === "popup" && item.is_popup);
    return matchesSearch && matchesFilter;
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingEvents = filteredEvents.filter(
    (item) => new Date(item.event_date) >= today,
  );
  const pastEvents = filteredEvents.filter(
    (item) => new Date(item.event_date) < today,
  );

  const stats = {
    total: events.length,
    published: events.filter((e) => e.is_published).length,
    upcoming: events.filter(
      (e) => e.is_published && new Date(e.event_date) > new Date(),
    ).length,
    popup: events.filter((e) => e.is_popup).length,
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString("tr-TR", { month: "short" }),
      year: date.getFullYear(),
      full: date.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };
  };

  const renderEventCard = (item: Event, isPast: boolean = false) => {
    const date = formatDate(item.event_date);
    const isUpcoming = new Date(item.event_date) > new Date();

    return (
      <Card
        key={item.id}
        className={`p-0 overflow-hidden hover:shadow-lg transition-shadow ${isPast ? "opacity-60" : ""}`}
      >
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 p-4 md:p-6">
          {/* Date Badge */}
          <div
            className={`w-full md:w-20 h-16 md:h-20 rounded-xl flex flex-row md:flex-col items-center justify-center gap-2 md:gap-0 text-white flex-shrink-0 ${isPast ? "bg-gradient-to-br from-gray-400 to-gray-500" : "bg-gradient-to-br from-[#1B2A4A] to-[#003366]"}`}
          >
            <span className="text-xl md:text-2xl font-bold">{date.day}</span>
            <span className="text-sm md:text-xs uppercase">{date.month}</span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 md:gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3
                    className={`font-semibold text-lg ${isPast ? "text-gray-600" : "text-gray-900"}`}
                  >
                    {item.title_tr}
                  </h3>
                  {item.is_popup && (
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Popup
                    </Badge>
                  )}
                  {isUpcoming && item.is_published && (
                    <Badge className="bg-[#C9A227]/20 text-[#C9A227] border-[#C9A227]/30 text-xs">
                      Yaklaşan
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 md:gap-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="w-4 h-4" />
                    {date.full}
                  </span>
                  {item.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {item.location}
                    </span>
                  )}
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
              href={`/etkinlikler/${item.slug}`}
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
              href={`/admin/etkinlikler/${item.id}`}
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
    );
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
                <CalendarDays className="w-6 h-6 text-[#C9A227]" />
              </div>
              <h1 className="font-heading font-bold text-2xl md:text-3xl">
                Etkinlikler
              </h1>
            </div>
            <p className="text-white/70 mt-2 max-w-xl text-sm md:text-base">
              Kulüp etkinliklerini oluşturun ve yönetin. Yaklaşan etkinlikler
              otomatik olarak öne çıkarılır.
            </p>
          </div>
          <Link href="/admin/etkinlikler/yeni">
            <Button className="bg-[#E31837] hover:bg-[#C41230] text-white gap-2 shadow-lg w-full md:w-auto">
              <Plus className="w-4 h-4" />
              Yeni Etkinlik
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mt-6 md:mt-8">
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white/60 text-xs md:text-sm">Toplam</p>
            <p className="text-xl md:text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white/60 text-xs md:text-sm">Yayında</p>
            <p className="text-xl md:text-2xl font-bold text-emerald-400">
              {stats.published}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white/60 text-xs md:text-sm">Yaklaşan</p>
            <p className="text-xl md:text-2xl font-bold text-[#C9A227]">
              {stats.upcoming}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white/60 text-xs md:text-sm">Popup</p>
            <p className="text-xl md:text-2xl font-bold text-blue-400">
              {stats.popup}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Etkinlik ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837]"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["all", "published", "draft", "popup"] as const).map((status) => (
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
              {status === "popup" && "Popup"}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length > 0 ? (
        <div className="grid gap-4">
          {/* Yaklaşan Etkinlikler */}
          {upcomingEvents.map((item) => renderEventCard(item, false))}

          {/* Tarihi Geçen Etkinlikler Ayracı */}
          {pastEvents.length > 0 && upcomingEvents.length > 0 && (
            <div className="relative py-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#F7F9FC] px-4 text-sm text-gray-500 font-medium">
                  Tarihi Geçen Etkinlikler
                </span>
              </div>
            </div>
          )}

          {/* Geçmiş Etkinlikler */}
          {pastEvents.map((item) => renderEventCard(item, true))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <CalendarDays className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-lg text-gray-900 mb-2">
            {searchQuery
              ? "Arama sonucu bulunamadı"
              : "Henüz etkinlik bulunmuyor"}
          </h3>
          <p className="text-gray-500 mb-6">
            {searchQuery
              ? "Farklı bir arama terimi deneyin"
              : "İlk etkinliğinizi oluşturarak başlayın"}
          </p>
          {!searchQuery && (
            <Link href="/admin/etkinlikler/yeni">
              <Button className="bg-[#E31837] hover:bg-[#C41230] gap-2">
                <Plus className="w-4 h-4" />
                Yeni Etkinlik Ekle
              </Button>
            </Link>
          )}
        </Card>
      )}
    </div>
  );
}
