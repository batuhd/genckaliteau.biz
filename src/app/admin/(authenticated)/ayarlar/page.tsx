'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Save, Users, Calendar, Trophy } from 'lucide-react';
import { getFriendlyErrorMessage } from '@/lib/error-messages';

interface SiteSettings {
  stats: {
    member_count: number;
    event_count: number;
    founded_year: number;
  };
}

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    stats: {
      member_count: 0,
      event_count: 0,
      founded_year: 2020,
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('key', 'stats')
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setSettings({ stats: data.value as SiteSettings['stats'] });
      }
    } catch (error) {
      const message = getFriendlyErrorMessage(error, 'load');
      toast.error(message);
      console.error('Ayarlar yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ key: 'stats', value: settings.stats });

      if (error) throw error;

      toast.success('Ayarlar kaydedildi');
    } catch (error) {
      const message = getFriendlyErrorMessage(error, 'save');
      toast.error(message);
      console.error('Ayarlar kaydedilirken hata:', error);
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
      <div className="bg-gradient-to-r from-[#1B2A4A] to-[#003366] rounded-2xl p-8 text-white">
        <h1 className="font-heading font-bold text-3xl mb-2">Site Ayarları</h1>
        <p className="text-white/70">Site istatistiklerini güncelleyin</p>
      </div>

      {/* Statistics */}
      <Card className="p-6">
        <h2 className="font-heading font-semibold text-xl text-[#1B2A4A] mb-6 flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Site İstatistikleri
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="w-4 h-4 inline mr-1" />
              Üye Sayısı
            </label>
            <Input
              type="number"
              value={settings.stats.member_count}
              onChange={(e) => setSettings({
                ...settings,
                stats: { ...settings.stats, member_count: parseInt(e.target.value) || 0 }
              })}
              placeholder="150"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Etkinlik Sayısı
            </label>
            <Input
              type="number"
              value={settings.stats.event_count}
              onChange={(e) => setSettings({
                ...settings,
                stats: { ...settings.stats, event_count: parseInt(e.target.value) || 0 }
              })}
              placeholder="25"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kuruluş Yılı
            </label>
            <Input
              type="number"
              value={settings.stats.founded_year}
              onChange={(e) => setSettings({
                ...settings,
                stats: { ...settings.stats, founded_year: parseInt(e.target.value) || 2020 }
              })}
              placeholder="2020"
            />
          </div>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSave}
          className="bg-[#E31837] hover:bg-[#C41230] gap-2"
          isLoading={saving}
        >
          <Save className="w-4 h-4" />
          Ayarları Kaydet
        </Button>
      </div>
    </div>
  );
}
