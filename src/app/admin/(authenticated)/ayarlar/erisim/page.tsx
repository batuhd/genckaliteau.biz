"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Shield, Power, Eye, EyeOff, RefreshCw } from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/error-messages";
import type { PageAccessControl } from "@/types";

export default function AccessControlAdminPage() {
  const [pages, setPages] = useState<PageAccessControl[]>([]);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Sayfa erişimlerini çek
      const { data: pagesData, error: pagesError } = await supabase
        .from("page_access_control")
        .select("*")
        .order("page_path", { ascending: true });

      if (pagesError) throw pagesError;
      setPages(pagesData || []);

      // Bakım modu durumunu çek
      const { data: settingsData, error: settingsError } = await supabase
        .from("global_settings")
        .select("setting_value")
        .eq("setting_key", "maintenance_mode")
        .single();

      if (settingsError && settingsError.code !== "PGRST116")
        throw settingsError;

      setMaintenanceMode(settingsData?.setting_value || false);
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "load");
      toast.error(message);
      console.error("Veri yükleme hatası:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePage = async (page: PageAccessControl) => {
    try {
      const { error } = await supabase
        .from("page_access_control")
        .update({ is_accessible: !page.is_accessible })
        .eq("id", page.id);

      if (error) throw error;

      toast.success(
        page.is_accessible
          ? `"${page.page_name_tr}" sayfası kapatıldı`
          : `"${page.page_name_tr}" sayfası açıldı`,
      );
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "update");
      toast.error(message);
      console.error("Sayfa durumu güncellenirken hata:", error);
    }
  };

  const handleToggleMaintenanceMode = async () => {
    const newValue = !maintenanceMode;
    const message = newValue
      ? "Bakım modunu aktif etmek istediğinize emin misiniz? Tüm ziyaretçiler erişim engellendi sayfasına yönlendirilecek."
      : "Bakım modunu kapatmak istediğinize emin misiniz? Site normal erişime açılacak.";

    if (!confirm(message)) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("global_settings")
        .update({ setting_value: newValue })
        .eq("setting_key", "maintenance_mode");

      if (error) throw error;

      toast.success(
        newValue
          ? "Bakım modu aktif edildi"
          : "Bakım modu devre dışı bırakıldı",
      );
      fetchData();
    } catch (error) {
      const message = getFriendlyErrorMessage(error, "update");
      toast.error(message);
      console.error("Bakım modu güncellenirken hata:", error);
    } finally {
      setSaving(false);
    }
  };

  const openAllPages = async () => {
    if (!confirm("Tüm sayfaları açmak istediğinize emin misiniz?")) return;

    setSaving(true);
    try {
      // Her sayfayı tek tek güncelle (toplu update RLS ile sorun çıkarabiliyor)
      const updatePromises = pages.map((page) =>
        supabase
          .from("page_access_control")
          .update({ is_accessible: true })
          .eq("id", page.id),
      );

      const results = await Promise.all(updatePromises);

      // Hata kontrolü
      const errors = results.filter((r) => r.error);
      if (errors.length > 0) {
        console.error("Bazı sayfalar açılırken hata:", errors);
        toast.error(`${errors.length} sayfa açılamadı`);
      } else {
        toast.success("Tüm sayfalar açıldı");
      }

      fetchData();
    } catch (error) {
      console.error("Hata:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Sayfalar açılırken bir hata oluştu";
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const closeAllPages = async () => {
    if (!confirm("Tüm sayfaları kapatmak istediğinize emin misiniz?")) return;

    setSaving(true);
    try {
      // Her sayfayı tek tek güncelle (toplu update RLS ile sorun çıkarabiliyor)
      const updatePromises = pages.map((page) =>
        supabase
          .from("page_access_control")
          .update({ is_accessible: false })
          .eq("id", page.id),
      );

      const results = await Promise.all(updatePromises);

      // Hata kontrolü
      const errors = results.filter((r) => r.error);
      if (errors.length > 0) {
        console.error("Bazı sayfalar kapatılırken hata:", errors);
        toast.error(`${errors.length} sayfa kapatılamadı`);
      } else {
        toast.success("Tüm sayfalar kapatıldı");
      }

      fetchData();
    } catch (error) {
      console.error("Hata:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Sayfalar kapatılırken bir hata oluştu";
      toast.error(errorMessage);
    } finally {
      setSaving(false);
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
          <h1 className="text-2xl font-bold text-[#1B2A4A]">
            Sayfa Erişim Kontrolü
          </h1>
          <p className="text-gray-500 mt-1">
            Sayfaların erişim durumunu ve bakım modunu yönetin
          </p>
        </div>
        <Button
          onClick={fetchData}
          variant="outline"
          className="gap-2"
          disabled={loading}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Yenile
        </Button>
      </div>

      {/* Bakım Modu Alert */}
      {maintenanceMode && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-800">BAKIM MODU AKTİF</h3>
              <p className="text-amber-700 text-sm mt-1">
                Site bakım modundadır. Tüm ziyaretçiler erişim engellendi
                sayfasına yönlendiriliyor.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bakım Modu Kontrolü */}
      <Card
        className={`p-6 ${maintenanceMode ? "bg-amber-50 border-amber-200" : "bg-white"}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                maintenanceMode ? "bg-amber-100" : "bg-gray-100"
              }`}
            >
              <Shield
                className={`w-6 h-6 ${maintenanceMode ? "text-amber-600" : "text-gray-600"}`}
              />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Bakım Modu</h3>
              <p className="text-sm text-gray-500">
                {maintenanceMode
                  ? "Site bakımda (tüm ziyaretçiler yönlendiriliyor)"
                  : "Site normal çalışıyor"}
              </p>
            </div>
          </div>
          <Button
            onClick={handleToggleMaintenanceMode}
            variant="outline"
            className={`gap-2 ${maintenanceMode ? "border-amber-500 text-amber-600 hover:bg-amber-50" : "bg-amber-500 text-white border-amber-500 hover:bg-amber-600"}`}
            disabled={saving}
          >
            <Power className="w-4 h-4" />
            {maintenanceMode ? "Bakım Modunu Kapat" : "Bakım Modunu Aç"}
          </Button>
        </div>
      </Card>

      {/* Toplu İşlemler */}
      <div className="flex gap-4">
        <Button
          onClick={openAllPages}
          variant="outline"
          className="gap-2 flex-1"
          disabled={saving}
        >
          <Eye className="w-4 h-4" />
          Tüm Sayfaları Aç
        </Button>
        <Button
          onClick={closeAllPages}
          variant="outline"
          className="gap-2 flex-1 border-red-200 text-red-600 hover:bg-red-50"
          disabled={saving}
        >
          <EyeOff className="w-4 h-4" />
          Tüm Sayfaları Kapat
        </Button>
      </div>

      {/* Sayfa Listesi */}
      <div className="space-y-3">
        <h2 className="font-semibold text-lg text-[#1B2A4A]">Sayfa Listesi</h2>

        {pages.map((page) => (
          <Card
            key={page.id}
            className={`p-4 ${!page.is_accessible ? "opacity-60 bg-gray-50" : ""}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    page.is_accessible ? "bg-emerald-100" : "bg-gray-200"
                  }`}
                >
                  {page.is_accessible ? (
                    <Eye className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-gray-500" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium">{page.page_name_tr}</h3>
                  <p className="text-sm text-gray-500">{page.page_path}</p>
                </div>
              </div>

              <Button
                onClick={() => handleTogglePage(page)}
                variant="outline"
                size="sm"
                className={`gap-2 ${
                  page.is_accessible
                    ? "border-emerald-500 text-emerald-600 hover:bg-emerald-50"
                    : "bg-gray-600 text-white border-gray-600 hover:bg-gray-700"
                }`}
                disabled={saving}
              >
                {page.is_accessible ? (
                  <>
                    <EyeOff className="w-4 h-4" /> Kapat
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" /> Aç
                  </>
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {pages.length === 0 && (
        <Card className="p-12 text-center">
          <Shield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Henüz sayfa kaydı yok
          </h3>
          <p className="text-gray-500">
            Database&apos;de sayfa erişim kaydı bulunamadı.
          </p>
        </Card>
      )}
    </div>
  );
}
