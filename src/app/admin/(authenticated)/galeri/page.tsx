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
  Globe,
  X,
  Save,
  ExternalLink,
  Grid3X3,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import Link from "next/link";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";

interface Album {
  id: string;
  title_tr: string;
  title_en: string;
  slug: string;
  description_tr: string;
  description_en: string;
  cover_image_url: string;
  created_at: string;
  sort_order: number;
  photo_count?: number;
}

interface Photo {
  id: string;
  album_id: string;
  url: string;
  caption_tr: string;
  caption_en: string;
  sort_order: number;
}

/**
 * Galeri yönetimi sayfası
 * Albüm ve fotoğraf yönetimi
 */
export default function GaleriAdminPage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");
  const [modalLang, setModalLang] = useState<"tr" | "en">("tr");
  const supabase = createClient();

  useEffect(() => {
    fetchAlbums();
  }, []);

  const fetchAlbums = async () => {
    try {
      const { data, error } = await supabase
        .from("albums")
        .select(
          "id, title_tr, title_en, slug, description_tr, description_en, cover_image_url, created_at, sort_order",
        )
        .order("sort_order", { ascending: true });

      if (error) throw error;

      // Get photo counts
      const albumsWithCount = await Promise.all(
        (data || []).map(async (album) => {
          const { count } = await supabase
            .from("photos")
            .select("id", { count: "exact", head: true })
            .eq("album_id", album.id);
          return { ...album, photo_count: count || 0 };
        }),
      );

      setAlbums(albumsWithCount);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Albümler yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPhotos = async (albumId: string) => {
    try {
      const { data, error } = await supabase
        .from("photos")
        .select("id, album_id, url, caption_tr, caption_en, sort_order")
        .eq("album_id", albumId)
        .order("sort_order", { ascending: true });

      if (error) throw error;
      setPhotos(data || []);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Fotoğraflar yüklenirken hata:", error);
    }
  };

  const handleSaveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlbum) return;

    try {
      const albumData = {
        title_tr: editingAlbum.title_tr,
        title_en: editingAlbum.title_en,
        slug: editingAlbum.slug,
        description_tr: editingAlbum.description_tr,
        description_en: editingAlbum.description_en,
        cover_image_url: editingAlbum.cover_image_url,
      };

      if (editingAlbum.id) {
        const { error } = await supabase
          .from("albums")
          .update(albumData)
          .eq("id", editingAlbum.id);

        if (error) throw error;
        toast.success("Albüm güncellendi");
      } else {
        const { error } = await supabase.from("albums").insert(albumData);

        if (error) throw error;
        toast.success("Yeni albüm oluşturuldu");
      }

      setIsModalOpen(false);
      setEditingAlbum(null);
      setModalLang("tr");
      fetchAlbums();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Albüm kaydedilirken hata:", error);
    }
  };

  const handleDeleteAlbum = async (id: string) => {
    if (
      !confirm(
        "Bu albümü ve içindeki tüm fotoğrafları silmek istediğinize emin misiniz?",
      )
    )
      return;

    try {
      await supabase.from("photos").delete().eq("album_id", id);
      const { error } = await supabase.from("albums").delete().eq("id", id);

      if (error) throw error;
      toast.success("Albüm silindi");
      fetchAlbums();
      if (selectedAlbum?.id === id) {
        setSelectedAlbum(null);
        setPhotos([]);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Silme işlemi başarısız";
      toast.error("Silme hatası: " + errorMessage);
    }
  };

  const handleAddPhoto = async () => {
    if (!selectedAlbum || !newPhotoUrl) return;

    try {
      const { error } = await supabase.from("photos").insert({
        album_id: selectedAlbum.id,
        url: newPhotoUrl,
        caption_tr: newPhotoCaption,
        caption_en: "",
      });

      if (error) throw error;
      toast.success("Fotoğraf eklendi");
      setNewPhotoUrl("");
      setNewPhotoCaption("");
      fetchPhotos(selectedAlbum.id);
      fetchAlbums();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "save");
      toast.error(message);
      console.error("Fotoğraf eklenirken hata:", error);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm("Bu fotoğrafı silmek istediğinize emin misiniz?")) return;

    try {
      const { error } = await supabase
        .from("photos")
        .delete()
        .eq("id", photoId);

      if (error) throw error;
      toast.success("Fotoğraf silindi");
      if (selectedAlbum) fetchPhotos(selectedAlbum.id);
      fetchAlbums();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "delete");
      toast.error(message);
      console.error("Fotoğraf silinirken hata:", error);
    }
  };

  const handleReorderPhoto = async (
    photoId: string,
    direction: "up" | "down",
  ) => {
    const currentIndex = photos.findIndex((p) => p.id === photoId);
    if (currentIndex === -1) return;

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= photos.length) return;

    const newPhotos = [...photos];
    const [movedPhoto] = newPhotos.splice(currentIndex, 1);
    newPhotos.splice(newIndex, 0, movedPhoto);

    // Update local state immediately for better UX
    setPhotos(newPhotos);

    // Update all photos' sort_order in the database
    try {
      const updates = newPhotos.map((photo, index) => ({
        id: photo.id,
        sort_order: index,
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from("photos")
          .update({ sort_order: update.sort_order })
          .eq("id", update.id);

        if (error) throw error;
      }

      toast.success("Sıralama güncellendi");
    } catch (error) {
      toast.error("Sıralama güncellenirken hata oluştu");
      console.error("Sıralama hatası:", error);
      // Revert to original order on error
      if (selectedAlbum) fetchPhotos(selectedAlbum.id);
    }
  };

  const handleReorderAlbum = async (
    albumId: string,
    direction: "up" | "down",
  ) => {
    const currentIndex = albums.findIndex((a) => a.id === albumId);
    if (currentIndex === -1) return;

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= albums.length) return;

    const newAlbums = [...albums];
    const [movedAlbum] = newAlbums.splice(currentIndex, 1);
    newAlbums.splice(newIndex, 0, movedAlbum);

    // Update local state immediately for better UX
    setAlbums(newAlbums);

    // Update all albums' sort_order in the database
    try {
      const updates = newAlbums.map((album, index) => ({
        id: album.id,
        sort_order: index,
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from("albums")
          .update({ sort_order: update.sort_order })
          .eq("id", update.id);

        if (error) throw error;
      }

      toast.success("Albüm sıralaması güncellendi");
    } catch (error) {
      toast.error("Sıralama güncellenirken hata oluştu");
      console.error("Albüm sıralama hatası:", error);
      // Revert to original order on error
      fetchAlbums();
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const openNewAlbumModal = () => {
    setEditingAlbum({
      id: "",
      title_tr: "",
      title_en: "",
      slug: "",
      description_tr: "",
      description_en: "",
      cover_image_url: "",
      created_at: new Date().toISOString(),
      sort_order: albums.length,
    });
    setModalLang("tr");
    setIsModalOpen(true);
  };

  const openEditAlbumModal = (album: Album) => {
    setEditingAlbum({ ...album });
    setModalLang("tr");
    setIsModalOpen(true);
  };

  const selectAlbum = (album: Album) => {
    setSelectedAlbum(album);
    fetchPhotos(album.id);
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
          <h1 className="text-2xl font-bold text-[#1B2A4A]">Galeri Yönetimi</h1>
          <p className="text-gray-500 mt-1">Fotoğraf albümlerini yönetin</p>
        </div>
        <Button
          onClick={openNewAlbumModal}
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
        >
          <Plus className="w-4 h-4" />
          Yeni Albüm
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Albums List */}
        <div className="lg:col-span-1">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Grid3X3 className="w-4 h-4" />
            Albümler ({albums.length})
          </h2>
          <div className="space-y-3">
            {albums.map((album, index) => (
              <div
                key={album.id}
                onClick={() => selectAlbum(album)}
                className={cn(
                  "p-4 rounded-xl cursor-pointer transition-all relative",
                  selectedAlbum?.id === album.id
                    ? "bg-[#E31837]/10 border-2 border-[#E31837]"
                    : "bg-gray-50 border-2 border-transparent hover:bg-gray-100",
                )}
              >
                {/* Order Badge */}
                <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-[#E31837] text-white text-xs flex items-center justify-center font-medium shadow-sm">
                  {index + 1}
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                    {album.cover_image_url ? (
                      <img
                        src={album.cover_image_url}
                        alt={album.title_tr}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-[#1B2A4A] truncate">
                      {album.title_tr}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {album.photo_count} fotoğraf
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      {/* Reorder Buttons */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReorderAlbum(album.id, "up");
                        }}
                        disabled={index === 0}
                        className="p-1.5 rounded text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Yukarı taşı"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReorderAlbum(album.id, "down");
                        }}
                        disabled={index === albums.length - 1}
                        className="p-1.5 rounded text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Aşağı taşı"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <div className="w-px h-4 bg-gray-300 mx-1" />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditAlbumModal(album);
                        }}
                        className="p-1.5 rounded text-blue-600 hover:bg-blue-50"
                        title="Düzenle"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAlbum(album.id);
                        }}
                        className="p-1.5 rounded text-red-600 hover:bg-red-50"
                        title="Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {albums.length === 0 && (
            <Card className="p-8 text-center">
              <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Henüz albüm yok</p>
            </Card>
          )}
        </div>

        {/* Photos */}
        <div className="lg:col-span-2">
          {selectedAlbum ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">
                  {selectedAlbum.title_tr} - Fotoğraflar ({photos.length})
                </h2>
                <Link
                  href={`/galeri/${selectedAlbum.slug}`}
                  target="_blank"
                  className="text-sm text-[#E31837] hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Görüntüle
                </Link>
              </div>

              {/* Add Photo */}
              <Card className="p-4 mb-4">
                <h3 className="font-medium text-gray-900 mb-3">
                  Fotoğraf Ekle
                </h3>
                <div className="space-y-3">
                  <Input
                    id="photo-url-input"
                    type="url"
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="https://i.ibb.co/xxxxx/image.jpg"
                  />
                  <Input
                    type="text"
                    value={newPhotoCaption}
                    onChange={(e) => setNewPhotoCaption(e.target.value)}
                    placeholder="Fotoğraf açıklaması (opsiyonel)"
                  />
                  <div className="p-2 bg-blue-50 rounded text-xs text-blue-700 flex items-center gap-1">
                    <Globe className="w-3 h-3" />
                    <strong>imgbb.co</strong>&apos;ya yükleyip linki
                    yapıştırabilirsiniz
                  </div>
                  <Button
                    onClick={handleAddPhoto}
                    disabled={!newPhotoUrl}
                    className="w-full bg-[#E31837] hover:bg-[#C41230]"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Ekle
                  </Button>
                </div>
              </Card>

              {/* Photos Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {photos.map((photo, index) => (
                  <div key={photo.id} className="relative group aspect-square">
                    <img
                      src={photo.url}
                      alt={photo.caption_tr || ""}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeletePhoto(photo.id)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg shadow-lg hover:bg-red-600 transition-colors z-10"
                      title="Fotoğrafı sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {/* Reorder Buttons */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleReorderPhoto(photo.id, "up")}
                        disabled={index === 0}
                        className="p-1.5 bg-white/90 text-gray-700 rounded-lg shadow-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="Yukarı taşı"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReorderPhoto(photo.id, "down")}
                        disabled={index === photos.length - 1}
                        className="p-1.5 bg-white/90 text-gray-700 rounded-lg shadow-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="Aşağı taşı"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                    {/* Order Number */}
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 text-white text-xs rounded-lg">
                      #{index + 1}
                    </div>
                    {photo.caption_tr && (
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent rounded-b-lg">
                        <p className="text-white text-xs truncate">
                          {photo.caption_tr}
                        </p>
                      </div>
                    )}
                  </div>
                ))}

                {/* Add Photo Button */}
                <button
                  onClick={() =>
                    document.getElementById("photo-url-input")?.focus()
                  }
                  className="aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-[#E31837] hover:bg-[#E31837]/5 flex flex-col items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-8 h-8 text-gray-400" />
                  <span className="text-sm text-gray-500">Fotoğraf Ekle</span>
                </button>
              </div>

              {photos.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Bu albümde henüz fotoğraf yok</p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 bg-gray-50 rounded-xl">
              <Grid3X3 className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500">Bir albüm seçin</p>
            </div>
          )}
        </div>
      </div>

      {/* Album Modal */}
      {isModalOpen && editingAlbum && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="sticky top-0 bg-white p-6 border-b border-gray-100 flex items-center justify-between z-10 rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold text-[#1B2A4A]">
                  {editingAlbum.id ? "Albüm Düzenle" : "Yeni Albüm"}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {editingAlbum.id
                    ? "Albüm bilgilerini güncelleyin"
                    : "Yeni bir fotoğraf albümü oluşturun"}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSaveAlbum} className="p-6 space-y-6">
              {/* Language Toggle */}
              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setModalLang("tr")}
                  className={cn(
                    "px-4 py-2 rounded-md text-sm font-medium transition-all",
                    modalLang === "tr"
                      ? "bg-white text-[#E31837] shadow-sm"
                      : "text-gray-600 hover:text-gray-900",
                  )}
                >
                  🇹🇷 Türkçe
                </button>
                <button
                  type="button"
                  onClick={() => setModalLang("en")}
                  className={cn(
                    "px-4 py-2 rounded-md text-sm font-medium transition-all",
                    modalLang === "en"
                      ? "bg-white text-[#E31837] shadow-sm"
                      : "text-gray-600 hover:text-gray-900",
                  )}
                >
                  🇬🇧 English
                </button>
              </div>

              {/* Cover Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <ImageIcon className="w-4 h-4 inline mr-1" />
                  Kapak Fotoğrafı
                </label>
                <Input
                  type="url"
                  value={editingAlbum.cover_image_url}
                  onChange={(e) =>
                    setEditingAlbum({
                      ...editingAlbum,
                      cover_image_url: e.target.value,
                    })
                  }
                  placeholder="https://i.ibb.co/xxxxx/image.jpg"
                />
                <div className="mt-2 p-2 bg-blue-50 rounded-lg text-xs text-blue-700 flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  <strong>imgbb.co</strong>&apos;ya yükleyip linki
                  yapıştırabilirsiniz
                </div>
                {editingAlbum.cover_image_url && (
                  <div className="mt-3 w-full h-32 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={editingAlbum.cover_image_url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Title & Slug */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Albüm Adı <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="text"
                    value={
                      modalLang === "tr"
                        ? editingAlbum.title_tr
                        : editingAlbum.title_en
                    }
                    onChange={(e) => {
                      const title = e.target.value;
                      if (modalLang === "tr") {
                        setEditingAlbum({
                          ...editingAlbum,
                          title_tr: title,
                          slug: editingAlbum.slug || generateSlug(title),
                        });
                      } else {
                        setEditingAlbum({ ...editingAlbum, title_en: title });
                      }
                    }}
                    placeholder={
                      modalLang === "tr"
                        ? "Etkinlik Fotoğrafları"
                        : "Event Photos"
                    }
                    required
                  />
                </div>

                {modalLang === "tr" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL Slug
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-sm">/galeri/</span>
                      <Input
                        value={editingAlbum.slug}
                        onChange={(e) =>
                          setEditingAlbum({
                            ...editingAlbum,
                            slug: e.target.value,
                          })
                        }
                        placeholder="etkinlik-fotograflari"
                        required
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Açıklama{" "}
                  <span className="text-gray-400 font-normal">(opsiyonel)</span>
                </label>
                <textarea
                  value={
                    modalLang === "tr"
                      ? editingAlbum.description_tr
                      : editingAlbum.description_en
                  }
                  onChange={(e) =>
                    setEditingAlbum({
                      ...editingAlbum,
                      [modalLang === "tr"
                        ? "description_tr"
                        : "description_en"]: e.target.value,
                    })
                  }
                  placeholder="Albüm açıklaması..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837] resize-none"
                />
              </div>
            </form>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white p-6 border-t border-gray-100 flex justify-end gap-3 rounded-b-2xl">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                İptal
              </Button>
              <Button
                type="submit"
                form="album-form"
                onClick={handleSaveAlbum}
                className="bg-[#E31837] hover:bg-[#C41230] gap-2"
              >
                <Save className="w-4 h-4" />
                {editingAlbum.id ? "Güncelle" : "Oluştur"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
