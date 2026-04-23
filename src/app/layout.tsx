import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LanguageProvider } from "@/context/language-context";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Altınbaş Genç Kalite Kulübü",
    template: "%s | Altınbaş Genç Kalite Kulübü",
  },
  description:
    "Altınbaş Üniversitesi Genç Kalite Kulübü — Kaliteyi birlikte inşa ediyoruz.",
  keywords: [
    "Altınbaş",
    "Genç Kalite",
    "Kulüp",
    "Üniversite",
    "Kalite Yönetimi",
    "Etkinlikler",
  ],
  authors: [{ name: "Altınbaş Genç Kalite Kulübü" }],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Altınbaş Genç Kalite Kulübü",
    title: "Altınbaş Genç Kalite Kulübü",
    description: "Kaliteyi birlikte inşa ediyoruz.",
  },
  icons: {
    icon: [
      { url: "/images/logo.png", sizes: "32x32", type: "image/png" },
      { url: "/images/logo.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/images/logo.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/images/logo.png"],
  },
};

export const viewport = {
  themeColor: "#1B2A4A",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${outfit.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <>
            <link
              rel="preconnect"
              href={process.env.NEXT_PUBLIC_SUPABASE_URL}
            />
            <link
              rel="dns-prefetch"
              href={process.env.NEXT_PUBLIC_SUPABASE_URL}
            />
          </>
        )}
      </head>
      <body
        className="min-h-screen bg-bg text-text-primary font-body antialiased"
        suppressHydrationWarning
      >
        <LanguageProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#1B2A4A",
                color: "#FFFFFF",
                border: "none",
              },
            }}
          />
          <Analytics />
          <SpeedInsights />
        </LanguageProvider>
        <div
          dangerouslySetInnerHTML={{
            __html: `
<!--
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🚀 GENÇ KALİTE KULÜBÜ // 2026                              ║
║                                                              ║
║   Selam! Burayı keşfettiğine göre detaylara hakim birisin.   ║
║                                                              ║
║   Sistemdeki bir hata, açık veya her türlü önerin için:      ║
║   📧 batuhdede@gmail.com | genckalitekulubu@altinbas.edu.tr  ║
║                                                              ║
║   Geri bildirimlerin kulübümüzce ödüllendirilecektir.        ║
║                                                              ║
║   "Kalite asla tesadüf değildir."                            ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
-->`,
          }}
        />
      </body>
    </html>
  );
}
