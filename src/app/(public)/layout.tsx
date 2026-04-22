import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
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

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className={`${inter.variable} ${outfit.variable} min-h-screen flex flex-col bg-bg text-text-primary font-body antialiased`}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

