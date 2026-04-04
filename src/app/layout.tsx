import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { Suspense } from 'react';
import { Toaster } from 'sonner';
import { Analytics } from '@vercel/analytics/next';
import { LanguageProvider } from '@/context/language-context';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-body',
  display: 'swap',
  preload: true,
  adjustFontFallback: true,
});

const outfit = Outfit({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-heading',
  display: 'swap',
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: {
    default: 'Altınbaş Genç Kalite Kulübü',
    template: '%s | Altınbaş Genç Kalite Kulübü',
  },
  description:
    'Altınbaş Üniversitesi Genç Kalite Kulübü — Kaliteyi birlikte inşa ediyoruz. Duyurular, etkinlikler, galeri ve daha fazlası.',
  keywords: [
    'Altınbaş',
    'Genç Kalite',
    'Kulüp',
    'Üniversite',
    'Kalite Yönetimi',
    'Etkinlikler',
  ],
  authors: [{ name: 'Altınbaş Genç Kalite Kulübü' }],
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName: 'Altınbaş Genç Kalite Kulübü',
    title: 'Altınbaş Genç Kalite Kulübü',
    description: 'Kaliteyi birlikte inşa ediyoruz.',
  },
};

// Resource hints for critical 3rd party domains
export const viewport = {
  themeColor: '#1B2A4A',
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" data-scroll-behavior="smooth" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        {/* Preconnect to critical domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://gvunfckclpknkcpaoekx.supabase.co" />
        <link rel="dns-prefetch" href="https://gvunfckclpknkcpaoekx.supabase.co" />
      </head>
      <body className="min-h-screen flex flex-col bg-bg text-text-primary font-body antialiased" suppressHydrationWarning>
        <Suspense fallback={null}>
          <LanguageProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: '#1B2A4A',
                  color: '#FFFFFF',
                  border: 'none',
                },
              }}
            />
            <Analytics />
          </LanguageProvider>
        </Suspense>
      </body>
    </html>
  );
}
