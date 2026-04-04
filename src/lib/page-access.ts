import { createClient } from '@/lib/supabase/server';

// Path mapping: URL path -> quick_links icon değeri
const pathToIconMap: Record<string, string> = {
  '/duyurular': 'announcements',
  '/etkinlikler': 'events',
  '/galeri': 'gallery',
  '/hakkimizda': 'about',
  '/iletisim': 'contact',
  '/ekip': 'team',
};

/**
 * Sayfanın erişilebilir olup olmadığını kontrol eder
 * @param pathname - Kontrol edilecek sayfa path'i
 * @returns {Promise<boolean>} - Sayfa erişilebilirse true, değilse false
 */
export async function isPageAccessible(pathname: string): Promise<boolean> {
  try {
    // Ana sayfa her zaman erişilebilir
    if (pathname === '/') {
      return true;
    }
    
    // Base path'i bul
    let basePath = pathname;
    for (const route of Object.keys(pathToIconMap)) {
      if (pathname === route || pathname.startsWith(`${route}/`)) {
        basePath = route;
        break;
      }
    }
    
    const iconName = pathToIconMap[basePath];
    
    // Eğer mapping yoksa sayfa erişilebilir kabul et
    if (!iconName) {
      return true;
    }
    
    const supabase = await createClient();
    
    // Quick links tablosundan ilgili sayfanın durumunu kontrol et
    const { data, error } = await supabase
      .from('quick_links')
      .select('is_active')
      .eq('icon', iconName)
      .maybeSingle();
    
    if (error) {
      console.error('Error checking page access:', error);
      // Hata durumunda sayfaya izin ver
      return true;
    }
    
    // Eğer quick link yoksa varsayılan olarak erişilebilir
    if (!data) {
      return true;
    }
    
    return data.is_active;
  } catch (error) {
    console.error('Error in isPageAccessible:', error);
    // Hata durumunda sayfaya izin ver
    return true;
  }
}
