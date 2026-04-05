import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MaintenanceBanner } from '@/components/maintenance/MaintenanceBanner';
import { isMaintenanceMode } from '@/lib/page-access';
import '../globals.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-body',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-heading',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Altınbaş Genç Kalite Kulübü',
    template: '%s | Altınbaş Genç Kalite Kulübü',
  },
  description: 'Altınbaş Üniversitesi Genç Kalite Kulübü',
};

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default async function PublicLayout({ children }: PublicLayoutProps) {
  const headersList = await headers();
  const pathname = headersList.get('x-invoke-path') || headersList.get('x-pathname') || '/';
  
  // BAKIM MODU KONTROLÜ
  const maintenanceMode = await isMaintenanceMode();
  
  if (maintenanceMode) {
    // Bakım modu aktifse ve zaten erisim-engellendi sayfasında değilsek, oraya yönlendir
    if (!pathname.startsWith('/erisim-engellendi')) {
      redirect('/erisim-engellendi');
    }
    // Erişim engellendi sayfasındaysak, sadece onu göster (loop önleme)
    return (
      <div className={`${inter.variable} ${outfit.variable} min-h-screen flex flex-col bg-bg text-text-primary font-body antialiased`}>
        {children}
      </div>
    );
  }
  
  return (
    <div className={`${inter.variable} ${outfit.variable} min-h-screen flex flex-col bg-bg text-text-primary font-body antialiased`}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
