import { createClient } from '@/lib/supabase/server';

interface AccessCheckResult {
  accessible: boolean;
  mode: 'normal' | 'maintenance';
  message?: string;
}

/**
 * Sayfanın erişilebilir olup olmadığını kontrol eder
 * @param pathname - Kontrol edilecek sayfa path'i
 * @returns {Promise<AccessCheckResult>} - Erişim durumu ve mod bilgisi
 */
export async function isPageAccessible(pathname: string): Promise<AccessCheckResult> {
  try {
    const supabase = await createClient();
    
    // 1. Bakım Modu Kontrolü
    const { data: globalSettings, error: globalError } = await supabase
      .from('global_settings')
      .select('setting_key, setting_value')
      .eq('setting_key', 'maintenance_mode')
      .single();
    
    if (globalError) {
      console.error('Global settings error:', globalError);
      return { accessible: true, mode: 'normal' };
    }
    
    const isMaintenanceMode = globalSettings?.setting_value || false;
    
    // 2. Ana sayfa her zaman erişilebilir
    if (pathname === '/' || pathname === '') {
      return { 
        accessible: true, 
        mode: isMaintenanceMode ? 'maintenance' : 'normal',
        message: isMaintenanceMode ? 'Site geçici olarak bakımdadır.' : undefined
      };
    }
    
    // 3. Sayfa path'ini normalize et
    let basePath = pathname;
    const pathParts = pathname.split('/');
    if (pathParts.length > 2) {
      basePath = '/' + pathParts[1];
    }
    
    // 4. Veritabanından sayfa erişim durumunu kontrol et
    const { data: pageAccess, error: pageError } = await supabase
      .from('page_access_control')
      .select('is_accessible')
      .eq('page_path', basePath)
      .maybeSingle();
    
    if (pageError) {
      console.error('Page access error:', pageError);
      return { 
        accessible: true, 
        mode: isMaintenanceMode ? 'maintenance' : 'normal' 
      };
    }
    
    // Eğer sayfa kaydı yoksa, varsayılan olarak erişilebilir
    if (!pageAccess) {
      return { 
        accessible: true, 
        mode: isMaintenanceMode ? 'maintenance' : 'normal' 
      };
    }
    
    // Sayfa erişim durumunu döndür
    return {
      accessible: pageAccess.is_accessible,
      mode: isMaintenanceMode && pageAccess.is_accessible ? 'maintenance' : 'normal',
      message: !pageAccess.is_accessible 
        ? 'Bu sayfa şu anda erişime kapalıdır.' 
        : isMaintenanceMode 
          ? 'Site geçici olarak bakımdadır.' 
          : undefined
    };
    
  } catch (error) {
    console.error('Error in isPageAccessible:', error);
    return { accessible: true, mode: 'normal' };
  }
}

/**
 * Bakım modu durumunu kontrol eder
 * @returns {Promise<boolean>} - Bakım modu aktifse true
 */
export async function isMaintenanceMode(): Promise<boolean> {
  try {
    const supabase = await createClient();
    
    const { data, error } = await supabase
      .from('global_settings')
      .select('setting_value')
      .eq('setting_key', 'maintenance_mode')
      .single();
    
    if (error || !data) return false;
    
    return data.setting_value;
  } catch (error) {
    console.error('Error checking maintenance mode:', error);
    return false;
  }
}
