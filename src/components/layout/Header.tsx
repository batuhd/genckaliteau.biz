import { createClient } from '@/lib/supabase/server';
import { HeaderClient } from './HeaderClient';

export async function Header() {
  let navData: { id: string; title_tr: string; title_en: string | null; icon: string; link: string; order_index: number }[] = [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('quick_links')
      .select('id, title_tr, title_en, icon, link, order_index')
      .eq('is_active', true)
      .order('order_index', { ascending: true });

    if (!error && data) {
      navData = data;
    }
  } catch (error) {
    console.error('Error fetching quick links:', error);
  }

  return <HeaderClient initialNavData={navData} />;
}
