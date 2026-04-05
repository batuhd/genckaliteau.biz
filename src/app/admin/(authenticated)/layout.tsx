import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminLayoutClient from './layout-client';

// Admin sayfaları her zaman dinamik render edilmeli (auth kontrolü)
export const dynamic = 'force-dynamic';

export default async function AdminAuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      console.log('Admin auth error:', error.message);
      redirect('/admin/giris');
    }
    
    if (!user) {
      console.log('No user found, redirecting to login');
      redirect('/admin/giris');
    }

    console.log('Admin authenticated:', user.email);
    
    return <AdminLayoutClient>{children}</AdminLayoutClient>;
  } catch (err) {
    console.error('Admin layout error:', err);
    redirect('/admin/giris');
  }
}
